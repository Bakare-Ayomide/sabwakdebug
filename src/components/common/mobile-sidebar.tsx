"use client";

import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface MobileSidebarProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileSidebar({ children, className }: MobileSidebarProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!isMounted) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={(props) => (
        <button 
          {...props} 
          className={cn("md:hidden p-2 hover:bg-muted rounded-xl transition-all active:scale-95", className)}
        >
          <Menu className="w-6 h-6" />
        </button>
      )} />
      <SheetContent side="left" className="p-0 bg-white w-72 border-r">
        {children}
      </SheetContent>
    </Sheet>
  );
}
