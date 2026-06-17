"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { useTransition } from "react";
import { Role } from "@/generated/client";

export function UserFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const query = searchParams.get("q") || "";
  const activeRole = searchParams.get("role") || "";

  function updateParams(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
      <div className="relative flex-1 max-w-md w-full group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <Input
          placeholder="Search users..."
          className="pl-9 h-11 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/20"
          value={query}
          onChange={(e) => updateParams("q", e.target.value)}
        />
        {query && (
          <button 
            onClick={() => updateParams("q", null)}
            className="absolute right-3 top-1/2 -translate-y-1/2 hover:text-destructive transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide w-full md:w-auto">
        <Button
          variant={!activeRole ? "default" : "secondary"}
          onClick={() => updateParams("role", null)}
          className="rounded-full h-9 text-[10px] uppercase font-bold tracking-widest px-4"
        >
          All Roles
        </Button>
        {Object.values(Role).map((r) => (
          <Button
            key={r}
            variant={activeRole === r ? "default" : "secondary"}
            onClick={() => updateParams("role", r)}
            className="rounded-full h-9 text-[10px] uppercase font-bold tracking-widest px-4"
          >
            {r}
          </Button>
        ))}
      </div>
      
      {isPending && (
        <div className="fixed top-4 right-4 animate-spin h-5 w-5 border-2 border-primary border-t-transparent rounded-full" />
      )}
    </div>
  );
}
