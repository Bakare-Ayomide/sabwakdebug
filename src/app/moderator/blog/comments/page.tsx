import { getBlogCommentsAdmin } from "@/app/actions/blog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { MessageSquareWarning } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CommentStatusButton } from "@/components/blog/comment-status-button";

export default async function ModeratorCommentsPage() {
  const comments = await getBlogCommentsAdmin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Comment Moderation</h1>
          <p className="text-muted-foreground">Review and approve reader responses before publication.</p>
        </div>
      </div>

      {/* Desktop view */}
      <div className="hidden md:block rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[300px]">Article</TableHead>
              <TableHead>Author</TableHead>
              <TableHead className="w-[400px]">Comment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-2">
                            <MessageSquareWarning className="w-8 h-8 opacity-20" />
                            <p>No comments to review.</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                comments.map((comment) => (
                    <TableRow key={comment.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <Link href={`/blog/${comment.post.slug}`} className="text-primary hover:underline font-medium text-sm line-clamp-2">
                            {comment.post.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-sm">
                            <span className="font-bold">{comment.user?.name || comment.guestName || "Anonymous"}</span>
                            <span className="text-xs text-muted-foreground">{comment.user?.email || comment.guestEmail}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-serif text-sm text-foreground/80 line-clamp-3 leading-relaxed">
                            "{comment.body}"
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                comment.status === "APPROVED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                comment.status === "REJECTED" ? "border-red-500/50 text-red-600 bg-red-500/5" :
                                "border-yellow-500/50 text-yellow-600 bg-yellow-500/5"
                            )}
                        >
                          {comment.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(comment.createdAt, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="flex justify-end gap-2">
                            {comment.status !== "APPROVED" && (
                                <CommentStatusButton commentId={comment.id} status="APPROVED" />
                            )}
                            {comment.status !== "REJECTED" && (
                                <CommentStatusButton commentId={comment.id} status="REJECTED" />
                            )}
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
        {comments.length === 0 ? (
          <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground italic flex flex-col items-center gap-2">
            <MessageSquareWarning className="w-8 h-8 opacity-20" />
            <p>No comments to review.</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="rounded-2xl border bg-card p-4 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Article</span>
                  <Link href={`/blog/${comment.post.slug}`} className="block text-primary hover:underline font-medium text-sm line-clamp-1">
                    {comment.post.title}
                  </Link>
                </div>
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-[10px] uppercase font-bold shrink-0",
                    comment.status === "APPROVED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                    comment.status === "REJECTED" ? "border-red-500/50 text-red-600 bg-red-500/5" :
                    "border-yellow-500/50 text-yellow-600 bg-yellow-500/5"
                  )}
                >
                  {comment.status}
                </Badge>
              </div>

              <div className="space-y-1 bg-muted/30 rounded-xl p-3">
                <div className="text-xs font-semibold text-foreground/80">
                  {comment.user?.name || comment.guestName || "Anonymous"} 
                  <span className="font-normal text-muted-foreground ml-1">
                    ({comment.user?.email || comment.guestEmail})
                  </span>
                </div>
                <p className="font-serif text-sm text-foreground/80 italic mt-1 leading-relaxed">
                  "{comment.body}"
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 border-t text-xs text-muted-foreground">
                <div>
                  {format(comment.createdAt, "MMM d, yyyy")}
                </div>
                <div className="flex items-center gap-2">
                  {comment.status !== "APPROVED" && (
                    <CommentStatusButton commentId={comment.id} status="APPROVED" />
                  )}
                  {comment.status !== "REJECTED" && (
                    <CommentStatusButton commentId={comment.id} status="REJECTED" />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
