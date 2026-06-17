"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function SearchInput() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    // Redirect to products page with search query
    const params = new URLSearchParams(searchParams.toString());
    params.set("search", query.trim());
    router.push(`/products?${params.toString()}`);
  };

  return (
    <form 
      onSubmit={handleSearch}
      className={cn(
        "hidden lg:flex items-center relative group transition-all duration-300",
        isFocused ? "w-64" : "w-48"
      )}
    >
      <Search className={cn(
        "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors",
        isFocused ? "text-primary" : "text-muted-foreground"
      )} />
      <input
        type="search"
        placeholder="System search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="pl-10 pr-4 h-10 w-full rounded-xl border border-subtle bg-muted/30 text-xs font-semibold placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/20 focus:bg-background transition-all"
      />
    </form>
  );
}
