"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function isEditorialStaff() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN" || session?.user?.role === "MODERATOR";
}

export async function getBlogPostsAdmin() {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  return await prisma.blogPost.findMany({
    include: {
      author: { select: { name: true, email: true } },
      categories: true,
      tags: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function upsertBlogPost(data: {
  id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImageCloudinaryId?: string;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED" | "UNPUBLISHED";
  metaTitle?: string;
  metaDescription?: string;
  categoryIds: string[];
  tagNames: string[];
}) {
  const session = await getServerSession(authOptions);
  if (!session || !(await isEditorialStaff())) throw new Error("Unauthorized");

  const { id, categoryIds, tagNames, ...rest } = data;

  if (id) {
    await prisma.blogPost.update({ 
        where: { id }, 
        data: {
          ...rest,
          categories: { set: categoryIds.map((cId) => ({ id: cId })) },
          tags: {
            set: [], // Clear existing tags in Prisma requires set: [] then connect, or just don't handle tags like this if we want to retain them. Actually set: tags works if we mapped them. Easiest is to set.
            connectOrCreate: tagNames.map((name) => ({
              where: { name },
              create: { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
            })),
          }
        } 
    });
  } else {
    await prisma.blogPost.create({ 
        data: {
            ...rest,
            authorId: session.user.id,
            categories: { connect: categoryIds.map((cId) => ({ id: cId })) },
            tags: {
              connectOrCreate: tagNames.map((name) => ({
                where: { name },
                create: { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') },
              })),
            }
        } 
    });
  }

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true };
}

export async function deleteBlogPost(id: string) {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true };
}

export async function getBlogTags() {
  return await prisma.blogTag.findMany({
    orderBy: { name: "asc" },
  });
}

export async function likeBlogPost(id: string) {
  try {
    await prisma.blogPost.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });
    revalidatePath(`/blog`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export async function addBlogComment(postId: string, body: string, guestEmail?: string, guestName?: string) {
  const session = await getServerSession(authOptions);
  
  if (!session && (!guestEmail || !guestName)) {
    return { success: false, error: "Must be logged in or provide name and email." };
  }

  try {
    await prisma.blogComment.create({
      data: {
        postId,
        body,
        userId: session?.user?.id || null,
        guestEmail: session ? null : guestEmail,
        guestName: session ? null : guestName,
        status: "PENDING", // All comments require moderation initially
      },
    });
    
    // We do not revalidate the blog path immediately as it requires moderation
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getBlogCommentsAdmin(status?: "PENDING" | "APPROVED" | "REJECTED") {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  return await prisma.blogComment.findMany({
    where: status ? { status } : {},
    include: {
      post: { select: { title: true, slug: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateCommentStatus(id: string, status: "APPROVED" | "REJECTED") {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  const comment = await prisma.blogComment.update({
    where: { id },
    data: { status },
    include: { post: true },
  });

  revalidatePath("/admin/blog/comments");
  revalidatePath(`/blog/${comment.post.slug}`);
  return { success: true };
}

export async function createCategory(name: string) {
    const session = await getServerSession(authOptions);
    if (!["ADMIN", "MODERATOR", "RECEPTIONIST"].includes(session?.user?.role || "")) {
        throw new Error("Unauthorized");
    }

    try {
        const slug = name.toLowerCase().trim().replace(/ /g, "-").replace(/[^\w-]+/g, "");
        const category = await prisma.category.create({
            data: { name, slug }
        });

        revalidatePath("/admin/blog");
        revalidatePath("/admin/products");
        return { success: true, category };
    } catch (error: any) {
        if (error.code === 'P2002') {
            const slug = name.toLowerCase().trim().replace(/ /g, "-").replace(/[^\w-]+/g, "");
            const existing = await prisma.category.findUnique({
                where: { slug }
            });
            if (existing) {
                return { success: true, category: existing, alreadyExisted: true };
            }
            return { success: false, error: "Category already exists" };
        }
        return { success: false, error: "Database error" };
    }
}
