import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { buttonVariants } from "@/components/ui/button";
import { PostViewTracker } from "@/components/post-view-tracker";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

type PostPageProps = {
  params: Promise<{ id: string }>;
};

type PostDetail = {
  id: number;
  title: string;
  content: string | null;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

async function getPostOr404(id: string): Promise<PostDetail> {
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const post = await prisma.post.findUnique({
    where: { id: numericId },
    select: {
      id: true,
      title: true,
      content: true,
      published: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!post || !post.published) {
    notFound();
  }

  return post;
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostOr404(id);

  return {
    title: post.title,
    description:
      post.content?.slice(0, 120) ??
      "\u8fd9\u7bc7\u6587\u7ae0\u6682\u65f6\u6ca1\u6709\u6458\u8981\u5185\u5bb9\u3002",
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params;
  const post = await getPostOr404(id);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col px-4 py-8 text-slate-800 md:px-6 md:py-12">
      <PostViewTracker postId={post.id} />
      <div className="mb-4">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "h-8 rounded-none px-2 text-slate-500 hover:text-slate-800"
          )}
        >
          <ArrowLeft className="size-4" />
          {"\u8fd4\u56de\u9996\u9875"}
        </Link>
      </div>

      <Card className="rounded-none border-x-0 bg-white py-0 shadow-none ring-0">
        <CardHeader className="rounded-none px-0 pt-2 pb-5">
          <h1 className="text-3xl leading-tight font-bold text-slate-900 md:text-4xl">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <span>
              {"\u53d1\u5e03\u4e8e "}
              {formatDate(post.createdAt)}
            </span>
            <span>
              {"\u66f4\u65b0\u4e8e "}
              {formatDate(post.updatedAt)}
            </span>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="px-0 py-8">
          <article className="mx-auto max-w-3xl whitespace-pre-wrap text-[17px] leading-8 text-slate-700">
            {post.content?.trim() ||
              "\u8fd9\u7bc7\u6587\u7ae0\u6682\u65f6\u6ca1\u6709\u6b63\u6587\u5185\u5bb9\u3002"}
          </article>
        </CardContent>
      </Card>
    </main>
  );
}
