import { EyeIcon, FileTextIcon, FolderIcon, PencilLineIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

type AdminStatsCardsProps = {
  totalViews: number
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  resourcesCount: number
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value)
}

export function AdminStatsCards({
  totalViews,
  totalPosts,
  publishedPosts,
  draftPosts,
  resourcesCount,
}: AdminStatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-5 dark:*:data-[slot=card]:bg-card">
      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Views</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(totalViews)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <EyeIcon />
              Real-time
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Read from Redis counters</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Total Posts</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(totalPosts)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <FileTextIcon />
              MySQL
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">All posts in database</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Published Posts</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(publishedPosts)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <PencilLineIcon />
              Online
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Visible on homepage</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Draft Posts</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(draftPosts)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <PencilLineIcon />
              Editing
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Not published yet</div>
        </CardFooter>
      </Card>

      <Card className="@container/card">
        <CardHeader>
          <CardDescription>Resource Files</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            {formatNumber(resourcesCount)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <FolderIcon />
              Public
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">Files under COS /blog</div>
        </CardFooter>
      </Card>
    </div>
  )
}
