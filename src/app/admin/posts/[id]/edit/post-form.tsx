"use client"

import { useActionState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updatePostAction, type UpdatePostActionState } from "@/app/admin/posts/actions"
import { SubmitButton } from "./submit-button"

type EditPostFormProps = {
  post: {
    id: number
    title: string
    content: string | null
    published: boolean
  }
}

const initialState: UpdatePostActionState = {}

export function EditPostForm({ post }: EditPostFormProps) {
  const action = updatePostAction.bind(null, post.id)
  const [state, formAction] = useActionState(action, initialState)

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Post Title</Label>
        <Input
          id="title"
          name="title"
          required
          maxLength={120}
          defaultValue={post.title}
          placeholder="Enter post title"
        />
        {state.errors?.title ? (
          <p className="text-sm text-destructive">{state.errors.title[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content</Label>
        <textarea
          id="content"
          name="content"
          rows={14}
          maxLength={20_000}
          defaultValue={post.content ?? ""}
          placeholder="Write the post body in plain text"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {state.errors?.content ? (
          <p className="text-sm text-destructive">{state.errors.content[0]}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <input
          id="published"
          name="published"
          type="checkbox"
          defaultChecked={post.published}
          className="size-4 rounded border border-input"
        />
        <Label htmlFor="published">Published</Label>
      </div>

      <SubmitButton />
    </form>
  )
}
