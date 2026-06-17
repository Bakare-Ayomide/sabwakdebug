"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { deleteBlogPost } from "@/app/actions/blog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface DeletePostButtonProps {
  postId: string;
  title?: string;
}

export function DeletePostButton({ postId, title }: DeletePostButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    const confirmMessage = title 
      ? `Are you sure you want to delete "${title}"?`
      : "Are you sure you want to delete this blog post?";

    if (!window.confirm(confirmMessage)) return;

    startTransition(async () => {
      try {
        const result = await deleteBlogPost(postId);
        if (result.success) {
          toast.success("Blog post deleted successfully");
          router.refresh();
        } else {
          toast.error("Failed to delete blog post");
        }
      } catch (error: any) {
        toast.error(error.message || "An error occurred while deleting the post");
      }
    });
  };

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={handleDelete}
      disabled={isPending}
      className="h-8 w-8 hover:bg-destructive/5 hover:text-destructive transition-colors"
      title="Delete Article"
    >
      {isPending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin text-destructive" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
    </Button>
  );
}
