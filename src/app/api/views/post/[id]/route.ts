import { NextResponse } from "next/server"
import { z } from "zod"
import { recordPostView } from "@/lib/view-stats"

const schema = z.object({
  id: z.coerce.number().int().positive(),
})

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const validated = schema.safeParse({ id })

  if (!validated.success) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  await recordPostView(validated.data.id)

  return NextResponse.json({ ok: true })
}
