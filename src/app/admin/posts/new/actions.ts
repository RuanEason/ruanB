"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

export type CreatePostActionState = {
  errors?: {
    title?: string[]
    content?: string[]
  }
}

const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Please enter a post title.")
    .max(120, "Title must be 120 characters or fewer."),
  content: z
    .string()
    .trim()
    .max(20_000, "Content must be 20000 characters or fewer.")
    .optional(),
  published: z.boolean(),
})

export async function createPostAction(
  _prevState: CreatePostActionState,
  formData: FormData
): Promise<CreatePostActionState> {
  const validatedFields = createPostSchema.safeParse({
    title: formData.get("title"),
    content: formData.get("content"),
    published: formData.get("published") === "on",
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { title, content, published } = validatedFields.data

  await prisma.post.create({
    data: {
      title,
      content: content?.length ? content : null,
      published,
    },
  })

  revalidatePath("/")
  revalidatePath("/admin")
  redirect("/admin")
}
