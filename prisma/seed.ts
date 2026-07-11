import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set.");
}

const prisma = new PrismaClient({
  adapter: new PrismaMariaDb(databaseUrl),
});

async function main() {
  const title = "\u6b22\u8fce\u6765\u5230\u6211\u7684\u6280\u672f\u535a\u5ba2";
  const content =
    "\u8fd9\u662f\u4e00\u7bc7\u6d4b\u8bd5\u5e16\u5b50\uff0c\u7528\u4e8e\u9a8c\u8bc1\u9996\u9875\u6587\u7ae0\u5217\u8868\u4e0e MySQL \u6570\u636e\u6e32\u67d3\u94fe\u8def\u3002";

  const existingPost = await prisma.post.findFirst({
    where: { title },
    select: { id: true },
  });

  if (existingPost) {
    await prisma.post.update({
      where: { id: existingPost.id },
      data: {
        content,
        published: true,
      },
    });
    console.log(`Seed completed: existing test post updated (id=${existingPost.id}).`);
    return;
  }

  const created = await prisma.post.create({
    data: {
      title,
      content,
      published: true,
    },
    select: { id: true },
  });

  console.log(`Seed completed: test post created (id=${created.id}).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
