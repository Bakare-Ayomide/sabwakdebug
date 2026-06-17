import { getCategories } from "@/app/actions/admin";
import { getBlogTags } from "@/app/actions/blog";
import { BlogForm } from "@/components/blog/blog-form";

export default async function NewBlogPage() {
  const categories = await getCategories();
  const existingTags = await getBlogTags();

  return (
    <div className="container py-10">
      <BlogForm categories={categories} existingTags={existingTags} redirectPath="/moderator/blog" />
    </div>
  );
}
