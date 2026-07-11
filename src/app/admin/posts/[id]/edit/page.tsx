import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { AdminShell } from "@/components/admin-shell"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { prisma } from "@/lib/prisma"
import { EditPostForm } from "./post-form"

type EditPostPageProps = {
  params: Promise<{ id: string }>
}

async function getPostOr404(id: string) {
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound()
  }

  const post = await prisma.post.findUnique({
    where: { id: numericId },
    select: {
      id: true,
      title: true,
      content: true,
      published: true,
      updatedAt: true,
    },
  })

  if (!post) {
    notFound()
  }

  return post
}

export async function generateMetadata({ params }: EditPostPageProps): Promise<Metadata> {
  const { id } = await params
  const post = await getPostOr404(id)

  return {
    title: `Edit: ${post.title}`,
    description: "Edit blog post in admin panel",
  }
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params
  const post = await getPostOr404(id)

  return (
    <AdminShell title="Edit Post">
      <div className="px-4 lg:px-6">
        <div className="mb-4">
          <Link
            href="/admin"
            className={cn(buttonVariants({ variant: "ghost" }))}
          >
            <ArrowLeftIcon />
            Back to Admin
          </Link>
        </div>

        <Card className="max-w-4xl">
          <CardHeader>
            <CardTitle>Edit Post</CardTitle>
            <CardDescription>
              Last updated at {post.updatedAt.toLocaleString("zh-CN")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EditPostForm post={post} />
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  )
}
