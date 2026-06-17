import { prisma } from "./db";
import { BlogPostStatus } from "@/generated/client";

export async function getBlogPosts({
  category,
  limit = 10,
}: {
  category?: string;
  limit?: number;
}) {
  return await prisma.blogPost.findMany({
    where: {
      status: BlogPostStatus.PUBLISHED,
      ...(category && {
        categories: {
          some: {
            slug: category,
          },
        },
      }),
    },
    include: {
      author: {
        select: {
          name: true,
          image: true,
        },
      },
      categories: true,
    },
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getBlogPostBySlug(slug: string) {
  if (!slug) return null;
  
  const normalized = decodeURIComponent(String(slug || "")).trim().replace(/^\/+|\/+$/g, "");
  
  return await prisma.blogPost.findFirst({
    where: { slug: normalized },
    include: {
      author: {
        select: {
          name: true,
          image: true,
          bio: true,
        },
      },
      categories: true,
      comments: {
        where: { status: "APPROVED" as any }, // Assuming an enum or status check
        include: {
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });
}
