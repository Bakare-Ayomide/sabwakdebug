"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from "lucide-react";
import { updateCommentStatus } from "@/app/actions/blog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface CommentStatusButtonProps {
  commentId: string;
  status: "APPROVED" | "REJECTED";
}

export function CommentStatusButton({ commentId, status }: CommentStatusButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleUpdate = () => {
    startTransition(async () => {
      try {
        const result = await updateCommentStatus(commentId, status);
        if (result.success) {
          toast.success(
            status === "APPROVED" 
              ? "Comment approved successfully" 
              : "Comment rejected successfully"
          );
          router.refresh();
        } else {
          toast.error("Failed to update comment status");
        }
      } catch (error: any) {
        toast.error(error.message || "An error occurred while updating status");
      }
    });
  };

  const isApprove = status === "APPROVED";

  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={handleUpdate}
      disabled={isPending}
      className={
        isApprove
          ? "h-8 w-8 hover:bg-green-500/10 hover:text-green-600 transition-colors"
          : "h-8 w-8 hover:bg-red-500/10 hover:text-red-600 transition-colors"
      }
      title={isApprove ? "Approve Comment" : "Reject Comment"}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isApprove ? (
        <Check className="w-4 h-4" />
      ) : (
        <X className="w-4 h-4" />
      )}
    </Button>
  );
}
