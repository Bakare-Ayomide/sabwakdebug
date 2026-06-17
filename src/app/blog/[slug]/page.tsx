import { getBlogPostBySlug } from "@/lib/blog";
import { notFound } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { BlogActions } from "@/components/blog/blog-actions";
import { BlogComments } from "@/components/blog/blog-comments";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  
  if (!slug) {
    notFound();
  }
  
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const session = await getServerSession(authOptions);

  return (
    <article className="container max-w-3xl py-12 px-4 shadow-sm">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            image: post.coverImageCloudinaryId
              ? [`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${post.coverImageCloudinaryId}`]
              : [],
            datePublished: post.createdAt.toISOString(),
            dateModified: post.updatedAt.toISOString(),
            author: [{
              "@type": "Person",
              name: post.author.name,
              url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://sabiwakanatural.com'}/author/${post.authorId}`
            }]
          })
        }}
      />
      {/* Header */}
      <header className="space-y-8 mb-12">
        <div className="space-y-4">
          <div className="flex gap-2">
            {post.categories.map((cat: any) => (
              <Badge key={cat.id} variant="secondary" className="font-semibold uppercase tracking-widest text-[10px]">
                {cat.name}
              </Badge>
            ))}
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight font-sans leading-[1.1]">
            {post.title}
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-serif italic leading-relaxed">
            {post.excerpt}
          </p>
        </div>

        <div className="flex items-center justify-between border-y py-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12 border-2 border-background shadow-md">
              <AvatarImage src={post.author.image || ""} />
              <AvatarFallback>{post.author.name?.[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-bold text-lg">{post.author.name}</span>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{format(post.createdAt, "MMMM d, yyyy")}</span>
                <span>·</span>
                <span>8 min read</span>
              </div>
            </div>
          </div>
          <BlogActions
            post={{
              id: post.id,
              title: post.title,
              likes: post.likes,
              slug: post.slug,
            }}
          />
        </div>
      </header>

      {/* Cover Image */}
      {post.coverImageCloudinaryId && (
        <div className="aspect-[16/9] relative rounded-3xl overflow-hidden mb-12 shadow-2xl">
          <Image
            src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_1080,w_1920/v1/${post.coverImageCloudinaryId}`}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Content */}
      <div className="font-serif text-xl leading-relaxed text-foreground/90 space-y-8 prose prose-slate dark:prose-invert max-w-none prose-p:mb-6 prose-p:leading-relaxed prose-h2:font-sans prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 prose-blockquote:border-l-primary prose-blockquote:italic prose-blockquote:bg-muted/30 prose-blockquote:p-8 prose-blockquote:rounded-r-2xl">
        {/* We'll use a library like react-markdown or just dangerouslySetInnerHTML for now if it's stored as HTML */}
        <div dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>

      <Separator className="my-16" />

      {/* Author Bio */}
      <section className="bg-muted/30 p-8 rounded-3xl flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
        <Avatar className="h-24 w-24">
          <AvatarImage src={post.author.image || ""} />
          <AvatarFallback>{post.author.name?.[0]}</AvatarFallback>
        </Avatar>
        <div className="space-y-2">
          <h3 className="text-xl font-bold">Written by {post.author.name}</h3>
          <p className="text-muted-foreground leading-relaxed">
            {post.author.bio || "Medical researcher and lead contributor at SabiWaka Journal, focusing on pharmaceutical ethics and supplement transparency."}
          </p>
        </div>
      </section>

      {/* Comments Section */}
      <BlogComments
        postId={post.id}
        comments={post.comments.filter((c: any) => c.status === "APPROVED")}
        isLoggedIn={!!session}
      />
    </article>
  );
}
