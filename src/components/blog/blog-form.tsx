"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { upsertBlogPost } from "@/app/actions/blog";
import { ImageUpload } from "@/components/common/image-upload";
import { toast } from "sonner";
import { Save, Loader2, FileText, Globe, Image as ImageIcon, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { BlogPost, Category, BlogTag } from "@/generated/client";
import { MultiSelect } from "@/components/ui/multi-select";
import { RichTextEditor } from "@/components/blog/editor";

const formSchema = z.object({
  title: z.string().min(2, "Title is required."),
  slug: z.string().min(2, "Slug is required."),
  content: z.string().min(10, "Content is required."),
  excerpt: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "UNPUBLISHED"]),
  coverImageCloudinaryId: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  categoryIds: z.array(z.string()),
  tagNames: z.array(z.string()),
});

interface BlogFormProps {
  initialData?: BlogPost & {
    categories: Category[];
    tags: BlogTag[];
  };
  categories: Category[];
  existingTags: BlogTag[];
  redirectPath?: string;
}

import { InlineCategoryCreate } from "./inline-category-create";

export function BlogForm({ initialData, categories: initialCategories, existingTags, redirectPath }: BlogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(initialCategories);

  const handleCategoryCreated = (newCategory: Category) => {
    setCategories(prev => {
      if (prev.some(c => c.id === newCategory.id)) return prev;
      return [...prev, newCategory];
    });
    // Automatically select the new category
    const currentIds = form.getValues("categoryIds");
    if (!currentIds.includes(newCategory.id)) {
      form.setValue("categoryIds", [...currentIds, newCategory.id], {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
      ...initialData,
      excerpt: initialData.excerpt || "",
      coverImageCloudinaryId: initialData.coverImageCloudinaryId || "",
      metaTitle: initialData.metaTitle || "",
      metaDescription: initialData.metaDescription || "",
      categoryIds: initialData.categories.map(c => c.id),
      tagNames: initialData.tags.map(t => t.name),
    } : {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      status: "DRAFT",
      coverImageCloudinaryId: "",
      metaTitle: "",
      metaDescription: "",
      categoryIds: [],
      tagNames: [],
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      const result = await upsertBlogPost({
        id: initialData?.id,
        ...values,
      });
      
      if (result.success) {
        toast.success(initialData ? "Post updated" : "Post created");
        router.push(redirectPath || "/admin/blog");
      }
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const generateSlug = () => {
    const title = form.getValues("title");
    if (title) {
      form.setValue("slug", title.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, ""));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-20">
        <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {initialData ? "Edit Article" : "New Article"}
              </h1>
              <p className="text-muted-foreground">Draft and publish rich-text blog content.</p>
            </div>
            <Button type="submit" disabled={loading} className="rounded-xl h-11 px-8 font-bold gap-2 shadow-lg shadow-primary/20">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {initialData ? "Save Changes" : "Publish Article"}
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {/* Editor Area */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Content Creation
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input 
                                            {...field} 
                                            onBlur={generateSlug} 
                                            placeholder="Article Title..."
                                            className="h-16 rounded-xl text-2xl font-bold border-none bg-muted/30 focus-visible:ring-primary/20 placeholder:text-muted-foreground/50" 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormControl>
                                        <RichTextEditor 
                                            content={field.value} 
                                            onChange={field.onChange} 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* Excerpt */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardContent className="pt-8">
                        <FormField
                            control={form.control}
                            name="excerpt"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Short Excerpt (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} className="min-h-[100px] rounded-xl resize-none bg-muted/30 border-none" placeholder="A brief summary of the article..." />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-8">
                {/* Publishing Options */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <Globe className="w-4 h-4" />
                            Publishing
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="status"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Status</FormLabel>
                                    <FormControl>
                                        <select 
                                            {...field} 
                                            className="w-full h-11 rounded-xl border bg-card px-3 shadow-sm focus:ring-2 focus:ring-primary/20 transition-all font-sans text-sm"
                                        >
                                            <option value="DRAFT">Draft</option>
                                            <option value="PUBLISHED">Published</option>
                                            <option value="SCHEDULED">Scheduled</option>
                                            <option value="UNPUBLISHED">Unpublished</option>
                                        </select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="slug"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">URL Slug</FormLabel>
                                    <FormControl>
                                        <Input {...field} className="h-11 rounded-xl font-mono text-xs" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="categoryIds"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Categories</FormLabel>
                                        <InlineCategoryCreate onCreated={handleCategoryCreated} />
                                    </div>
                                    <FormControl>
                                        <MultiSelect 
                                            options={categories.map(c => ({ label: c.name, value: c.id }))}
                                            selected={field.value}
                                            onChange={field.onChange}
                                            placeholder="Select categories..."
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         {/* Simple Tag Input for demo purposes */}
                         <FormField
                            control={form.control}
                            name="tagNames"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Tags (comma separated)</FormLabel>
                                    <FormControl>
                                        <Input 
                                            className="h-11 rounded-xl"
                                            placeholder="e.g. Health, Fitness, CBD"
                                            value={field.value.join(", ")}
                                            onChange={(e) => {
                                                const tags = e.target.value.split(",").map(t => t.trim()).filter(Boolean);
                                                field.onChange(tags);
                                            }}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* Cover Image */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            Cover Image
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8">
                         <FormField
                            control={form.control}
                            name="coverImageCloudinaryId"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormControl>
                                        <ImageUpload 
                                            aspectRatio="video"
                                            value={field.value} 
                                            onChange={field.onChange} 
                                            onRemove={() => field.onChange("")}
                                            folder="blog/covers"
                                            label="Upload Cover Image"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* SEO Metadata */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <Settings className="w-4 h-4" />
                            SEO Metadata
                        </CardTitle>
                        <CardDescription>Optimize for search engines.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="metaTitle"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Meta Title</FormLabel>
                                    <FormControl>
                                        <Input {...field} className="h-11 rounded-xl" placeholder={form.watch('title')} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="metaDescription"
                            render={({ field }: { field: any }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Meta Description</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} className="min-h-[100px] rounded-xl resize-none" placeholder={form.watch('excerpt')} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
      </form>
    </Form>
  );
}
