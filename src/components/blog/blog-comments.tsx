"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { addBlogComment } from "@/app/actions/blog";
import { toast } from "sonner";
import { MessageSquare, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";

interface Comment {
  id: string;
  body: string;
  createdAt: Date;
  user?: { name: string | null; image: string | null } | null;
  guestName?: string | null;
}

interface BlogCommentsProps {
  postId: string;
  comments: Comment[];
  isLoggedIn: boolean;
}

export function BlogComments({ postId, comments, isLoggedIn }: BlogCommentsProps) {
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [body, setBody] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    if (!isLoggedIn && (!guestName.trim() || !guestEmail.trim())) {
      toast.error("Please provide your name and email.");
      return;
    }

    setLoading(true);
    const res = await addBlogComment(postId, body, guestEmail, guestName);
    setLoading(false);

    if (res.success) {
      toast.success("Comment submitted and is pending moderation.");
      setBody("");
      setGuestName("");
      setGuestEmail("");
      setShowForm(false);
    } else {
      toast.error(res.error || "Failed to submit comment.");
    }
  };

  return (
    <section className="mt-16 space-y-12">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold font-sans flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary" />
            Responses ({comments.length})
        </h3>
        {!showForm && (
            <Button onClick={() => setShowForm(true)} className="rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
                Write a response
            </Button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-6 p-6 rounded-3xl bg-muted/30 border">
            {!isLoggedIn && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Name</Label>
                        <Input 
                            required 
                            value={guestName} 
                            onChange={e => setGuestName(e.target.value)} 
                            className="h-11 rounded-xl bg-background border-none focus-visible:ring-primary/20" 
                            placeholder="Your name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Email</Label>
                        <Input 
                            required 
                            type="email" 
                            value={guestEmail} 
                            onChange={e => setGuestEmail(e.target.value)} 
                            className="h-11 rounded-xl bg-background border-none focus-visible:ring-primary/20" 
                            placeholder="will not be published"
                        />
                    </div>
                </div>
            )}
            <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground ml-1">Your Response</Label>
                <Textarea 
                    required 
                    value={body} 
                    onChange={e => setBody(e.target.value)} 
                    className="min-h-[120px] rounded-2xl resize-none bg-background border-none p-4 focus-visible:ring-primary/20" 
                    placeholder="Share your thoughts..." 
                />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setShowForm(false)} className="rounded-xl font-bold">
                    Cancel
                </Button>
                <Button type="submit" disabled={loading} className="rounded-xl px-8 font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform gap-2">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Submit
                </Button>
            </div>
        </form>
      )}

      {comments.length === 0 ? (
        !showForm && (
            <div className="p-12 border-2 text-center space-y-4 bg-muted/10 rounded-3xl">
              <p className="text-muted-foreground font-serif text-lg">Be the first to share your thoughts.</p>
            </div>
        )
      ) : (
        <div className="space-y-8">
            {comments.map((comment) => (
                <div key={comment.id} className="group">
                    <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10 border shadow-sm">
                            <AvatarImage src={comment.user?.image || ""} />
                            <AvatarFallback>{(comment.user?.name || comment.guestName)?.[0] || "?"}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-3">
                            <div className="flex items-baseline justify-between">
                                <span className="font-bold text-sm">
                                    {comment.user?.name || comment.guestName || "Anonymous"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {format(comment.createdAt, "MMM d, yyyy")}
                                </span>
                            </div>
                            <p className="text-foreground/90 font-serif leading-relaxed text-sm md:text-base">
                                {comment.body}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      )}
    </section>
  );
}
