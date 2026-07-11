import Link from "next/link"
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
import { PostForm } from "./post-form"

export const metadata = {
  title: "Create Post",
  description: "Create a new blog post in admin panel",
}

export default function NewPostPage() {
  return (
    <AdminShell title="Create Post">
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
            <CardTitle>New Post</CardTitle>
            <CardDescription>
              Fill in post fields and save to database.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PostForm />
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  )
}
