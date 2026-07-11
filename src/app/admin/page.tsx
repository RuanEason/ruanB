import { AdminShell } from "@/components/admin-shell"
import { AdminNavigationPanel } from "@/components/admin-navigation-panel"
import { AdminResourcePanel, type ResourceFileItem } from "@/components/admin-resource-panel"
import { AdminPostTable } from "@/components/admin-post-table"
import { AdminStatsCards } from "@/components/admin-stats-cards"
import { AdminViewsChart } from "@/components/admin-views-chart"
import { listCosResourceFiles } from "@/lib/cos-resources"
import { prisma } from "@/lib/prisma"
import { getDailyViews, getPostViews, getTotalViews } from "@/lib/view-stats"

export const metadata = {
  title: "Admin Dashboard",
  description: "Blog admin dashboard",
}

async function getAdminPosts() {
  return prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      content: true,
      published: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

async function getResourceFiles(): Promise<ResourceFileItem[]> {
  try {
    return await listCosResourceFiles()
  } catch {
    return []
  }
}

async function getNavigationLinks() {
  return prisma.navigationLink.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      url: true,
      description: true,
      createdAt: true,
    },
  })
}

export default async function AdminPage() {
  const [
    posts,
    totalPosts,
    publishedPosts,
    totalViews,
    dailyViews90d,
    resources,
    navigationLinks,
  ] = await Promise.all([
    getAdminPosts(),
    prisma.post.count(),
    prisma.post.count({ where: { published: true } }),
    getTotalViews(),
    getDailyViews(90),
    getResourceFiles(),
    getNavigationLinks(),
  ])

  const viewsMap = await getPostViews(posts.map((post) => post.id))

  const postsWithViews = posts.map((post) => ({
    ...post,
    views: viewsMap[post.id] ?? 0,
  }))

  return (
    <AdminShell>
      <div className="flex flex-col gap-4 md:gap-6">
        <AdminStatsCards
          totalViews={totalViews}
          totalPosts={totalPosts}
          publishedPosts={publishedPosts}
          draftPosts={totalPosts - publishedPosts}
          resourcesCount={resources.length}
        />
        <div className="px-4 lg:px-6">
          <AdminViewsChart data90d={dailyViews90d} />
        </div>
        <AdminNavigationPanel links={navigationLinks} />
        <AdminResourcePanel files={resources} />
        <AdminPostTable posts={postsWithViews} />
      </div>
    </AdminShell>
  )
}
