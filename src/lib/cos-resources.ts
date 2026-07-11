import path from "node:path"
import COS from "cos-nodejs-sdk-v5"

export const COS_RESOURCE_PREFIX = "blog/"

export type CosResourceFile = {
  key: string
  name: string
  href: string
  ext: string
}

type CosEnvConfig = {
  secretId: string
  secretKey: string
  bucket: string
  region: string
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required env: ${name}`)
  }
  return value
}

function getOptionalEnv(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

export function getCosEnvConfig(): CosEnvConfig {
  return {
    secretId: getRequiredEnv("TENCENT_COS_SECRET_ID"),
    secretKey: getRequiredEnv("TENCENT_COS_SECRET_KEY"),
    bucket: getRequiredEnv("TENCENT_COS_BUCKET"),
    region: getRequiredEnv("TENCENT_COS_REGION"),
  }
}

function encodeCosKeyForUrl(key: string) {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/")
}

function getConfiguredCdnBaseUrl(): string | undefined {
  const configuredCdn =
    getOptionalEnv("NEXT_PUBLIC_CDN_DOMAIN") ?? getOptionalEnv("NEXT_PUBLIC_CDN_DAIMAIN")
  if (!configuredCdn) {
    return undefined
  }

  const urlWithProtocol = /^https?:\/\//i.test(configuredCdn)
    ? configuredCdn
    : `https://${configuredCdn}`

  try {
    const parsed = new URL(urlWithProtocol)
    const pathname = parsed.pathname.replace(/\/+$/, "")
    return `${parsed.origin}${pathname}`
  } catch {
    return undefined
  }
}

function getCosOriginBaseUrl() {
  const { bucket, region } = getCosEnvConfig()
  return `https://${bucket}.cos.${region}.myqcloud.com`
}

export function getCosObjectPublicUrl(key: string) {
  const baseUrl = getConfiguredCdnBaseUrl() ?? getCosOriginBaseUrl()
  return `${baseUrl}/${encodeCosKeyForUrl(key)}`
}

export async function listCosResourceFiles(): Promise<CosResourceFile[]> {
  const { secretId, secretKey, bucket, region } = getCosEnvConfig()
  const host = `${bucket}.cos.${region}.myqcloud.com`
  const baseUrl = `https://${host}/`

  const objects: Array<{ Key: string }> = []
  let marker: string | undefined

  while (true) {
    const query: Record<string, string> = {
      prefix: COS_RESOURCE_PREFIX,
      "max-keys": "1000",
    }

    if (marker) {
      query.marker = marker
    }

    const date = new Date().toUTCString()
    const authorization = COS.getAuthorization({
      SecretId: secretId,
      SecretKey: secretKey,
      Method: "GET",
      Key: "",
      Query: query,
      Headers: {
        host,
        date,
      },
    })

    const url = new URL(baseUrl)
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: authorization,
        Date: date,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(`COS list failed: ${response.status}`)
    }

    const xmlText = await response.text()
    const parsed = COS.util.xml2json(xmlText) as {
      ListBucketResult?: {
        Contents?: { Key?: string } | Array<{ Key?: string }>
        IsTruncated?: string
        NextMarker?: string
      }
    }

    const result = parsed.ListBucketResult
    const contents = result?.Contents

    if (Array.isArray(contents)) {
      objects.push(...contents.filter((item): item is { Key: string } => Boolean(item?.Key)))
    } else if (contents?.Key) {
      objects.push({ Key: contents.Key })
    }

    if (result?.IsTruncated !== "true") {
      break
    }

    marker = result.NextMarker || objects[objects.length - 1]?.Key
    if (!marker) {
      break
    }
  }

  return objects
    .map((objectItem) => objectItem.Key)
    .filter((key): key is string => Boolean(key))
    .filter((key) => key.startsWith(COS_RESOURCE_PREFIX) && !key.endsWith("/"))
    .map((key) => {
      const name = key.slice(key.lastIndexOf("/") + 1)
      return {
        key,
        name,
        href: getCosObjectPublicUrl(key),
        ext: path.extname(name).toLowerCase(),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"))
}
