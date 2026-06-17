import { getBlogPostsAdmin } from "@/app/actions/blog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Plus, Edit, FileText, Globe, Eye } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DeletePostButton } from "@/components/blog/delete-post-button";

export default async function ModeratorBlogPage() {
  const posts = await getBlogPostsAdmin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Blog CMS</h1>
          <p className="text-muted-foreground">Manage articles, categories, and SEO metadata.</p>
        </div>
        <Link href="/moderator/blog/new">
            <Button className="h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform gap-2">
                <Plus className="w-4 h-4" />
                Write Article
            </Button>
        </Link>
      </div>

      {/* Desktop view */}
      <div className="hidden md:block rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[400px]">Article</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Metrics</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-2">
                            <FileText className="w-8 h-8 opacity-20" />
                            <p>No blog posts found. Time to write!</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                posts.map((post) => (
                    <TableRow key={post.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold line-clamp-1">{post.title}</span>
                          <span className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            /{post.slug}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                post.status === "PUBLISHED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                post.status === "SCHEDULED" ? "border-blue-500/50 text-blue-600 bg-blue-500/5" :
                                "border-yellow-500/50 text-yellow-600 bg-yellow-500/5"
                            )}
                        >
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-medium">{post.author.name || "Unknown"}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1" title="Views">
                                <Eye className="w-3.5 h-3.5" />
                                {post.views}
                            </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(post.createdAt, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1">
                            {post.status === "PUBLISHED" && (
                                <Link href={`/blog/${post.slug}`} target="_blank">
                                    <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/5 hover:text-primary transition-colors">
                                        <Globe className="w-3.5 h-3.5" />
                                    </Button>
                                </Link>
                            )}
                            <Link href={`/moderator/blog/${post.id}`}>
                                <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/5 hover:text-primary transition-colors">
                                    <Edit className="w-3.5 h-3.5" />
                                </Button>
                            </Link>
                            <DeletePostButton postId={post.id} title={post.title} />
                        </div>
                      </TableCell>
                    </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile view */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {posts.length === 0 ? (
          <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground italic flex flex-col items-center gap-2">
            <FileText className="w-8 h-8 opacity-20" />
            <p>No blog posts found. Time to write!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className="rounded-2xl border bg-card p-4 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-bold line-clamp-2 leading-snug">{post.title}</h3>
                  <p className="text-xs text-muted-foreground font-mono">/{post.slug}</p>
                </div>
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-[10px] uppercase font-bold shrink-0",
                    post.status === "PUBLISHED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                    post.status === "SCHEDULED" ? "border-blue-500/50 text-blue-600 bg-blue-500/5" :
                    "border-yellow-500/50 text-yellow-600 bg-yellow-500/5"
                  )}
                >
                  {post.status}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground border-t border-b py-3">
                <div>
                  <span className="font-semibold text-foreground/80">Author:</span> {post.author.name || "Unknown"}
                </div>
                <div className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{post.views} views</span>
                </div>
                <div>
                  {format(post.createdAt, "MMM d, yyyy")}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                {post.status === "PUBLISHED" && (
                  <Link href={`/blog/${post.slug}`} target="_blank">
                    <Button size="sm" variant="outline" className="h-8 rounded-lg gap-1.5 text-xs">
                      <Globe className="w-3.5 h-3.5" />
                      View
                    </Button>
                  </Link>
                )}
                <Link href={`/moderator/blog/${post.id}`}>
                  <Button size="sm" variant="outline" className="h-8 rounded-lg gap-1.5 text-xs">
                    <Edit className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                </Link>
                <DeletePostButton postId={post.id} title={post.title} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
