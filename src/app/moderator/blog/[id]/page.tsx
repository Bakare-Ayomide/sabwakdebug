import { getCategories } from "@/app/actions/admin";
import { getBlogTags } from "@/app/actions/blog";
import { BlogForm } from "@/components/blog/blog-form";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function EditBlogPage({
  params,
}: {
  params: { id: string };
}) {
  const categories = await getCategories();
  const existingTags = await getBlogTags();

  const post = await prisma.blogPost.findUnique({
    where: { id: params.id },
    include: {
      categories: true,
      tags: true,
    },
  });

  if (!post) notFound();

  return (
    <div className="container py-10">
      <BlogForm 
        initialData={post as any} 
        categories={categories} 
        existingTags={existingTags} 
        redirectPath="/moderator/blog"
      />
    </div>
  );
}
