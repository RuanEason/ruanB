import Link from "next/link"
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { deletePostAction, togglePostPublishedAction } from "@/app/admin/posts/actions"

export type AdminPostItem = {
  id: number
  title: string
  content: string | null
  published: boolean
  views: number
  createdAt: Date
  updatedAt: Date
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

export function AdminPostTable({ posts }: { posts: AdminPostItem[] }) {
  return (
    <div className="px-4 lg:px-6">
      <div className="overflow-hidden rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[35%]">Title</TableHead>
              <TableHead className="w-[30%]">Content</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-24 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No posts yet. Create your first post.
                </TableCell>
              </TableRow>
            ) : (
              posts.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="max-w-0">
                    <p className="line-clamp-1 font-medium text-foreground">{post.title}</p>
                  </TableCell>
                  <TableCell className="max-w-0">
                    <p className="line-clamp-2 text-muted-foreground">
                      {post.content?.trim() || "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <form action={togglePostPublishedAction}>
                      <input type="hidden" name="id" value={post.id} />
                      <input
                        type="hidden"
                        name="nextPublished"
                        value={post.published ? "false" : "true"}
                      />
                      <Button type="submit" variant="ghost" className="h-auto px-0">
                        <Badge variant={post.published ? "default" : "outline"}>
                          {post.published ? "Published" : "Draft"}
                        </Badge>
                      </Button>
                    </form>
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {new Intl.NumberFormat("en-US").format(post.views)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(post.createdAt)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(post.updatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button size="icon" variant="ghost" />}>
                        <MoreHorizontalIcon />
                        <span className="sr-only">Open post actions</span>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem render={<Link href={`/admin/posts/${post.id}/edit`} />}>
                          <PencilIcon />
                          Edit
                        </DropdownMenuItem>
                        <form action={deletePostAction}>
                          <input type="hidden" name="id" value={post.id} />
                          <DropdownMenuItem
                            nativeButton
                            render={<button type="submit" />}
                            variant="destructive"
                          >
                            <Trash2Icon />
                            Delete
                          </DropdownMenuItem>
                        </form>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
