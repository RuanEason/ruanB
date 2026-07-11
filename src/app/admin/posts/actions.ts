"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const postIdSchema = z.coerce.number().int().positive()

const updatePostSchema = z.object({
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

export type UpdatePostActionState = {
  errors?: {
    title?: string[]
    content?: string[]
  }
}

export async function togglePostPublishedAction(formData: FormData) {
  const validated = z
    .object({
      id: postIdSchema,
      nextPublished: z
        .string()
        .transform((value) => value === "true")
        .pipe(z.boolean()),
    })
    .safeParse({
      id: formData.get("id"),
      nextPublished: formData.get("nextPublished"),
    })

  if (!validated.success) {
    return
  }

  const { id, nextPublished } = validated.data

  await prisma.post.update({
    where: { id },
    data: { published: nextPublished },
  })

  revalidatePath("/")
  revalidatePath("/admin")
  revalidatePath(`/posts/${id}`)
}

export async function deletePostAction(formData: FormData) {
  const validatedId = postIdSchema.safeParse(formData.get("id"))

  if (!validatedId.success) {
    return
  }

  const id = validatedId.data

  await prisma.post.delete({
    where: { id },
  })

  revalidatePath("/")
  revalidatePath("/admin")
  revalidatePath(`/posts/${id}`)
}

export async function updatePostAction(
  postId: number,
  _prevState: UpdatePostActionState,
  formData: FormData
): Promise<UpdatePostActionState> {
  const validatedId = postIdSchema.safeParse(postId)
  if (!validatedId.success) {
    return {}
  }

  const validatedFields = updatePostSchema.safeParse({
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

  await prisma.post.update({
    where: { id: validatedId.data },
    data: {
      title,
      content: content?.length ? content : null,
      published,
    },
  })

  revalidatePath("/")
  revalidatePath("/admin")
  revalidatePath(`/posts/${validatedId.data}`)
  revalidatePath(`/admin/posts/${validatedId.data}/edit`)
  redirect("/admin")
}
