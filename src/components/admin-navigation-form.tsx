"use client"

import { useActionState } from "react"
import { PlusIcon } from "lucide-react"
import {
  createNavigationLinkAction,
  type CreateNavigationLinkActionState,
} from "@/app/admin/navigation/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: CreateNavigationLinkActionState = {}

export function AdminNavigationForm() {
  const [state, formAction] = useActionState(createNavigationLinkAction, initialState)

  return (
    <form action={formAction} className="grid gap-3 md:grid-cols-[1fr_1.4fr_1.4fr_auto]">
      <div className="space-y-2">
        <Label htmlFor="navigation-title">Title</Label>
        <Input
          id="navigation-title"
          name="title"
          required
          maxLength={120}
          placeholder="OpenAI"
        />
        {state.errors?.title ? (
          <p className="text-sm text-destructive">{state.errors.title[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="navigation-url">URL</Label>
        <Input
          id="navigation-url"
          name="url"
          required
          maxLength={2048}
          placeholder="https://openai.com"
        />
        {state.errors?.url ? (
          <p className="text-sm text-destructive">{state.errors.url[0]}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="navigation-description">Description</Label>
        <Input
          id="navigation-description"
          name="description"
          maxLength={240}
          placeholder="Useful AI tools and docs"
        />
        {state.errors?.description ? (
          <p className="text-sm text-destructive">{state.errors.description[0]}</p>
        ) : null}
      </div>

      <div className="flex items-end">
        <Button type="submit" className="w-full md:w-auto">
          <PlusIcon />
          Add
        </Button>
      </div>

      {state.message ? (
        <p className="text-sm text-emerald-600 md:col-span-4">{state.message}</p>
      ) : null}
    </form>
  )
}
