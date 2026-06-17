"use client";

import { useModal } from "@/hooks/use-modal";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function GlobalModal() {
  const { isOpen, type, title, description, actionLabel, onAction, closeModal } = useModal();

  const handleAction = () => {
    if (onAction) {
      onAction();
    }
    closeModal();
  };

  const Icon = () => {
    switch (type) {
      case "error":
        return <ShieldAlert className="w-8 h-8 text-destructive" />;
      case "success":
        return <CheckCircle className="w-8 h-8 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-8 h-8 text-amber-500" />;
      default:
        return <Info className="w-8 h-8 text-primary" />;
    }
  };

  const getVariantStyles = () => {
    switch (type) {
      case "error":
        return "border-destructive/30 bg-destructive/5 ring-1 ring-destructive/20";
      case "success":
        return "border-green-500/30 bg-green-500/5 ring-1 ring-green-500/20";
      case "warning":
        return "border-amber-500/30 bg-amber-500/5 ring-1 ring-amber-500/20";
      default:
        return "border-primary/30 bg-primary/5 ring-1 ring-primary/20";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className={cn("sm:max-w-md rounded-2xl md:rounded-3xl border-2 p-0 overflow-hidden shadow-2xl", getVariantStyles())}>
        <div className="p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="p-3 bg-background rounded-full shadow-sm border border-subtle">
                 <Icon />
              </div>
              <div className="space-y-2">
                <DialogTitle className="text-2xl font-bold tracking-tight font-sans">
                  {title}
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground leading-relaxed">
                  {description}
                </DialogDescription>
              </div>
            </div>
            
            <DialogFooter className="sm:justify-center pt-2 gap-3 flex-col sm:flex-row">
              <Button
                variant={type === "error" ? "destructive" : type === "success" ? "default" : "secondary"}
                className={cn(
                    "w-full sm:w-auto rounded-full font-bold px-8",
                    type === "success" && "bg-green-600 hover:bg-green-700"
                )}
                onClick={handleAction}
              >
                {actionLabel || "Acknowledge"}
              </Button>
            </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
