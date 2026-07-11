import { NextResponse } from "next/server"
import { listCosResourceFiles } from "@/lib/cos-resources"

export async function GET() {
  try {
    const files = await listCosResourceFiles()
    return NextResponse.json({ files })
  } catch (error) {
    console.error("GET /api/cos/resources failed:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

