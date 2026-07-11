import { ExternalLinkIcon, NavigationIcon, Trash2Icon } from "lucide-react"
import { deleteNavigationLinkAction } from "@/app/admin/navigation/actions"
import { AdminNavigationForm } from "@/components/admin-navigation-form"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type AdminNavigationLinkItem = {
  id: number
  title: string
  url: string
  description: string | null
  createdAt: Date
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date)
}

export function AdminNavigationPanel({
  links,
}: {
  links: AdminNavigationLinkItem[]
}) {
  return (
    <Card id="navigation-links" className="mx-4 scroll-mt-16 lg:mx-6">
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>Navigation Links</CardTitle>
            <CardDescription>Manage websites shown in the homepage navigation tab.</CardDescription>
          </div>
          <Badge variant="outline">
            <NavigationIcon />
            {links.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <AdminNavigationForm />

        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[22%]">Title</TableHead>
                <TableHead className="w-[32%]">URL</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No navigation links yet.
                  </TableCell>
                </TableRow>
              ) : (
                links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="max-w-0">
                      <p className="line-clamp-1 font-medium text-foreground">{link.title}</p>
                    </TableCell>
                    <TableCell className="max-w-0">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-full items-center gap-1 text-primary hover:underline"
                      >
                        <span className="truncate">{link.url}</span>
                        <ExternalLinkIcon className="size-3.5 shrink-0" />
                      </a>
                    </TableCell>
                    <TableCell className="max-w-0 whitespace-normal text-muted-foreground">
                      <p className="line-clamp-2">{link.description?.trim() || "-"}</p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(link.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={deleteNavigationLinkAction}>
                        <input type="hidden" name="id" value={link.id} />
                        <Button type="submit" size="sm" variant="destructive">
                          <Trash2Icon />
                          Delete
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
