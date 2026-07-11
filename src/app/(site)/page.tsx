import Banner from "@/components/Banner";
import MainList, {
  type NavigationLinkListItem,
  type PostListItem,
  type ResourceListItem,
} from "@/components/MainList";
import { listCosResourceFiles } from "@/lib/cos-resources";
import { prisma } from "@/lib/prisma";

async function getPostList(): Promise<PostListItem[]> {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      content: true,
      createdAt: true,
    },
  });

  return posts.map((post) => ({
    id: post.id,
    title: post.title,
    content: post.content,
    createdAtISO: post.createdAt.toISOString(),
  }));
}

async function getResourceList(): Promise<ResourceListItem[]> {
  try {
    const files = await listCosResourceFiles();
    return files
      .map((file) => ({
        name: file.name,
        href: file.href,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

async function getNavigationLinkList(): Promise<NavigationLinkListItem[]> {
  const links = await prisma.navigationLink.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      url: true,
      description: true,
    },
  });

  return links;
}

export default async function Home() {
  const [posts, resources, navigationLinks] = await Promise.all([
    getPostList(),
    getResourceList(),
    getNavigationLinkList(),
  ]);

  return (
    <main className="flex min-h-screen flex-col items-center text-slate-900">
      <Banner />
      <MainList posts={posts} resources={resources} navigationLinks={navigationLinks} />
    </main>
  );
}
