import { randomUUID } from "node:crypto"
import path from "node:path"
import { NextResponse } from "next/server"
import STS from "qcloud-cos-sts"
import { COS_RESOURCE_PREFIX, getCosEnvConfig } from "@/lib/cos-resources"

const uploadBodySchema = {
  fileNameMaxLength: 200,
}

function sanitizeFileName(input: string) {
  const trimmed = input.trim().slice(0, uploadBodySchema.fileNameMaxLength)
  const fallback = "file"
  const normalized = trimmed || fallback
  const ext = path.extname(normalized).slice(0, 16).replace(/[^\w.-]/g, "")
  const base = normalized.slice(0, normalized.length - ext.length)
  const safeBase = base
    .normalize("NFKC")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)

  return `${safeBase || fallback}${ext}`
}

function makeObjectKey(fileName: string) {
  const safeFileName = sanitizeFileName(fileName)
  return `${COS_RESOURCE_PREFIX}${Date.now()}-${randomUUID().slice(0, 8)}-${safeFileName}`
}

function getUploadPolicy(bucket: string, region: string, key: string) {
  const appId = bucket.slice(bucket.lastIndexOf("-") + 1)
  const shortBucket = bucket.slice(0, bucket.lastIndexOf("-"))
  const resource = `qcs::cos:${region}:uid/${appId}:prefix//${appId}/${shortBucket}/${key}`

  return {
    version: "2.0",
    statement: [
      {
        action: [
          "name/cos:PutObject",
          "name/cos:PostObject",
          "name/cos:InitiateMultipartUpload",
          "name/cos:ListMultipartUploads",
          "name/cos:ListParts",
          "name/cos:UploadPart",
          "name/cos:CompleteMultipartUpload",
        ],
        effect: "allow",
        principal: { qcs: "*" },
        resource,
      },
    ],
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { fileName?: string }
    const fileName = body.fileName

    if (!fileName || typeof fileName !== "string") {
      return NextResponse.json({ error: "fileName is required" }, { status: 400 })
    }

    const { secretId, secretKey, bucket, region } = getCosEnvConfig()
    const key = makeObjectKey(fileName)
    const policy = getUploadPolicy(bucket, region, key)
    const startTime = Math.floor(Date.now() / 1000)

    const data = await STS.getCredential({
      secretId,
      secretKey,
      region,
      durationSeconds: 1800,
      policy,
    })

    if (!data?.credentials) {
      return NextResponse.json({ error: "Failed to issue temporary credentials" }, { status: 500 })
    }

    return NextResponse.json({
      bucket,
      region,
      key,
      credentials: {
        tmpSecretId: data.credentials.tmpSecretId,
        tmpSecretKey: data.credentials.tmpSecretKey,
        sessionToken: data.credentials.sessionToken,
        startTime: data.startTime || startTime,
        expiredTime: data.expiredTime,
      },
    })
  } catch (error) {
    console.error("POST /api/cos/sts failed:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

