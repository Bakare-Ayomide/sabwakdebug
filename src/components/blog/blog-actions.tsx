"use client";

import { useState, useOptimistic, startTransition } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Share2, Link as LinkIcon } from "lucide-react";
import { FaTwitter, FaFacebook, FaLinkedin } from "react-icons/fa";
import { likeBlogPost } from "@/app/actions/blog";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface BlogActionsProps {
  post: {
    id: string;
    likes: number;
    title: string;
    slug: string;
  };
}

export function BlogActions({ post }: BlogActionsProps) {
  const [likes, setLikes] = useState(post.likes);
  const [hasLiked, setHasLiked] = useState(false);
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    likes,
    (state, currentLikeStr: string) => state + 1
  );

  const handleLike = async () => {
    if (hasLiked) return;
    
    startTransition(() => {
      addOptimisticLike("like");
    });
    
    setHasLiked(true);
    const result = await likeBlogPost(post.id);
    
    if (result.success) {
      setLikes((prev) => prev + 1);
    } else {
      toast.error("Failed to like post.");
      setHasLiked(false);
    }
  };

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/blog/${post.slug}` : "";

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard!");
  };

  const shareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`, "_blank");
  };

  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, "_blank");
  };

  const shareLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, "_blank");
  };

  return (
    <div className="flex items-center gap-4">
      <Button 
        variant="outline" 
        size="lg" 
        onClick={handleLike}
        disabled={hasLiked}
        className={cn(
            "rounded-full gap-2 transition-all duration-500",
            hasLiked ? "bg-red-50 text-red-500 border-red-200" : "hover:text-red-500 hover:border-red-200"
        )}
      >
        <Heart className={cn("w-5 h-5", hasLiked && "fill-current animate-in zoom-in duration-300")} />
        <span className="font-bold font-sans">{optimisticLikes}</span>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger render={
            <Button variant="outline" size="lg" className="rounded-full gap-2">
                <Share2 className="w-5 h-5 text-muted-foreground" />
                <span className="font-bold font-sans">Share</span>
            </Button>
        } />
        <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
          <DropdownMenuItem onClick={copyLink} className="gap-3 rounded-lg py-2.5 cursor-pointer font-medium">
            <LinkIcon className="w-4 h-4 text-muted-foreground" />
            Copy Link
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1" />
          <DropdownMenuItem onClick={shareTwitter} className="gap-3 rounded-lg py-2.5 cursor-pointer font-medium hover:text-[#1DA1F2]">
            <FaTwitter className="w-4 h-4" />
            X (Twitter)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareFacebook} className="gap-3 rounded-lg py-2.5 cursor-pointer font-medium hover:text-[#4267B2]">
            <FaFacebook className="w-4 h-4" />
            Facebook
          </DropdownMenuItem>
          <DropdownMenuItem onClick={shareLinkedIn} className="gap-3 rounded-lg py-2.5 cursor-pointer font-medium hover:text-[#0077b5]">
            <FaLinkedin className="w-4 h-4" />
            LinkedIn
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
