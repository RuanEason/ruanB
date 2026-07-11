"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import COS from "cos-js-sdk-v5"
import { FileIcon, FileTextIcon, FolderOpenIcon, UploadIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export type ResourceFileItem = {
  key: string
  name: string
  href: string
  ext: string
}

type CosStsResponse = {
  bucket: string
  region: string
  key: string
  credentials: {
    tmpSecretId: string
    tmpSecretKey: string
    sessionToken: string
    startTime: number
    expiredTime: number
  }
}

function getFileIcon(ext: string) {
  if (ext === ".md" || ext === ".txt") {
    return <FileTextIcon className="size-4" />
  }
  return <FileIcon className="size-4" />
}

async function uploadOneFile(file: File): Promise<void> {
  const stsResponse = await fetch("/api/cos/sts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fileName: file.name }),
  })

  const stsData = (await stsResponse.json()) as Partial<CosStsResponse> & { error?: string }
  if (!stsResponse.ok) {
    throw new Error(stsData.error || "Failed to get upload credential")
  }

  const bucket = stsData.bucket
  const region = stsData.region
  const key = stsData.key
  const credentials = stsData.credentials

  if (!bucket || !region || !key || !credentials) {
    throw new Error("Incomplete STS response")
  }

  const cos = new COS({
    SecretId: credentials.tmpSecretId,
    SecretKey: credentials.tmpSecretKey,
    SecurityToken: credentials.sessionToken,
    StartTime: credentials.startTime,
    ExpiredTime: credentials.expiredTime,
  })

  await new Promise<void>((resolve, reject) => {
    cos.sliceUploadFile(
      {
        Bucket: bucket,
        Region: region,
        Key: key,
        Body: file,
      },
      (error) => {
        if (error) {
          reject(error)
          return
        }
        resolve()
      }
    )
  })
}

export function AdminResourcePanel({ files }: { files: ResourceFileItem[] }) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleOpenFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) {
      return
    }

    setIsUploading(true)
    setMessage("")
    setError("")

    try {
      for (const file of Array.from(selectedFiles)) {
        await uploadOneFile(file)
      }
      setMessage(`Uploaded ${selectedFiles.length} file(s) to COS.`)
      window.location.reload()
    } catch (uploadError) {
      console.error("COS upload failed:", uploadError)
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  return (
    <Card className="mx-4 lg:mx-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>Resource Files</CardTitle>
            <CardDescription>COS prefix: /blog</CardDescription>
          </div>
          <Button
            type="button"
            onClick={handleOpenFilePicker}
            disabled={isUploading}
            variant="outline"
          >
            <UploadIcon />
            {isUploading ? "Uploading..." : "Upload File"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {message ? <p className="text-sm text-emerald-600">{message}</p> : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {files.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <FolderOpenIcon className="size-4" />
              No files in COS /blog yet.
            </p>
          </div>
        ) : (
          <ul className="divide-y rounded-lg border">
            {files.map((file) => (
              <li key={file.key}>
                <Link
                  href={file.href}
                  target="_blank"
                  className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <span className="flex items-center gap-2">
                    {getFileIcon(file.ext)}
                    <span className="text-sm">{file.name}</span>
                  </span>
                  <Badge variant="outline">{file.ext || "file"}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

