"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const navigationLinkIdSchema = z.coerce.number().int().positive()

const createNavigationLinkSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Please enter a navigation title.")
    .max(120, "Title must be 120 characters or fewer."),
  url: z
    .string()
    .trim()
    .min(1, "Please enter a URL.")
    .max(2048, "URL must be 2048 characters or fewer.")
    .transform((value) =>
      /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(value) ? value : `https://${value}`
    )
    .pipe(z.string().url("Please enter a valid URL.")),
  description: z
    .string()
    .trim()
    .max(240, "Description must be 240 characters or fewer."),
})

export type CreateNavigationLinkActionState = {
  message?: string
  errors?: {
    title?: string[]
    url?: string[]
    description?: string[]
  }
}

export async function createNavigationLinkAction(
  _prevState: CreateNavigationLinkActionState,
  formData: FormData
): Promise<CreateNavigationLinkActionState> {
  const validatedFields = createNavigationLinkSchema.safeParse({
    title: formData.get("title"),
    url: formData.get("url"),
    description: formData.get("description") ?? "",
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { title, url, description } = validatedFields.data

  await prisma.navigationLink.create({
    data: {
      title,
      url,
      description: description.length ? description : null,
    },
  })

  revalidatePath("/")
  revalidatePath("/admin")

  return {
    message: "Navigation link added.",
  }
}

export async function deleteNavigationLinkAction(formData: FormData) {
  const validatedId = navigationLinkIdSchema.safeParse(formData.get("id"))

  if (!validatedId.success) {
    return
  }

  await prisma.navigationLink.delete({
    where: { id: validatedId.data },
  })

  revalidatePath("/")
  revalidatePath("/admin")
}
