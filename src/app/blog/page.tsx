import { getBlogPosts } from "@/lib/blog";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function BlogPage() {
  const posts = await getBlogPosts({ limit: 12 });
  const postsWithSlug = posts.filter((p: any) => Boolean(p?.slug));

  return (
    <div className="container max-w-5xl py-12 px-4 shadow-sm">
      <div className="space-y-4 mb-16 text-center md:text-left">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">The SabiWaka Journal</h1>
        <p className="text-xl text-muted-foreground font-serif italic max-w-2xl">
          Deep dives into medical research, supplement efficacy, and biotechnology.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-16">
        {postsWithSlug.map((post) => (
          <article key={post.id} className="group grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-7 space-y-4 order-2 md:order-1">
              <div className="flex items-center gap-3 text-sm">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={post.author.image || ""} />
                  <AvatarFallback>{post.author.name?.[0]}</AvatarFallback>
                </Avatar>
                <span className="font-bold">{post.author.name}</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">{format(post.createdAt, "MMM d, yyyy")}</span>
              </div>
              
              <Link href={`/blog/${post.slug}`} className="block group-hover:opacity-80 transition-opacity">
                <h2 className="text-2xl md:text-3xl font-bold font-sans tracking-tight leading-tight">
                  {post.title}
                </h2>
              </Link>
              
              <p className="text-muted-foreground font-serif text-lg leading-relaxed line-clamp-3">
                {post.excerpt}
              </p>

              <div className="flex items-center gap-4 pt-2">
                {post.categories.map((cat: any) => (
                  <Badge key={cat.id} variant="secondary" className="rounded-full font-medium">
                    {cat.name}
                  </Badge>
                ))}
                <span className="text-xs text-muted-foreground">5 min read</span>
              </div>
            </div>

            <div className="md:col-span-5 order-1 md:order-2">
              <Link href={`/blog/${post.slug}`}>
                <div className="aspect-[16/10] relative rounded-2xl overflow-hidden border bg-muted group-hover:shadow-lg transition-shadow">
                  {post.coverImageCloudinaryId ? (
                    <Image
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_600,w_800/v1/${post.coverImageCloudinaryId}`}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-200 animate-pulse" />
                  )}
                </div>
              </Link>
            </div>
          </article>
        ))}

        {posts.length === 0 && (
          <div className="py-20 text-center border-y border-dashed">
            <p className="text-muted-foreground font-serif italic text-lg">
              No articles found. Stay tuned for our inaugural release.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
