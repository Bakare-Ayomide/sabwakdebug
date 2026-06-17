"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useTransition } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Filter, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductFiltersProps {
  categories: { id: string; name: string; slug: string }[];
  vendors: { id: string; storeName: string; slug: string }[];
}

export function ProductFilters({ categories, vendors }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const activeCategory = searchParams.get("category");
  const activeVendor = searchParams.get("vendor");

  function updateParam(key: string, value: string | null) {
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

  const applyPrice = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("minPrice", minPrice);
    else params.delete("minPrice");
    
    if (maxPrice) params.set("maxPrice", maxPrice);
    else params.delete("maxPrice");

    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    startTransition(() => {
      router.push(pathname);
    });
  };

  return (
    <Sheet>
      <SheetTrigger render={
        <Button variant="outline" size="sm" className="gap-2 h-10 rounded-xl px-4 font-bold border-primary/20 text-primary">
          <Filter className="w-4 h-4" />
          Filter Products
        </Button>
      } />
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="pb-8">
          <SheetTitle className="text-2xl font-bold flex items-center justify-between">
            Filters
            <Button variant="ghost" size="sm" onClick={clearAll} className="text-xs font-bold uppercase tracking-widest text-muted-foreground mr-8">
                Clear All
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-10 pb-20 overflow-y-auto h-[calc(100vh-150px)] scrollbar-hide">
          {/* Categories */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Categories</h4>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateParam("category", activeCategory === cat.slug ? null : cat.slug)}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all",
                    activeCategory === cat.slug 
                        ? "bg-primary/10 border-primary text-primary font-bold" 
                        : "bg-muted/30 border-transparent hover:border-muted-foreground/20"
                  )}
                >
                  {cat.name}
                  {activeCategory === cat.slug && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <Separator className="opacity-50" />

          {/* Vendors */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Vendors</h4>
                <div className="space-y-2">
                    {vendors.map((v) => (
                        <button
                            key={v.id}
                            onClick={() => updateParam("vendor", activeVendor === v.slug ? null : v.slug)}
                            className={cn(
                                "flex items-center gap-3 w-full px-4 py-3 rounded-xl border text-sm transition-all",
                                activeVendor === v.slug 
                                    ? "bg-primary/10 border-primary text-primary font-bold" 
                                    : "bg-muted/30 border-transparent hover:border-muted-foreground/20"
                            )}
                        >
                            <div className={cn(
                                "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                                activeVendor === v.slug ? "bg-primary border-primary" : "border-muted-foreground/30"
                            )}>
                                {activeVendor === v.slug && <Check className="w-2.5 h-2.5 text-white" />}
                            </div>
                            {v.storeName}
                        </button>
                    ))}
                </div>
          </div>

          <Separator className="opacity-50" />

          {/* Price Range */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Price Range ($)</h4>
            <div className="flex items-center gap-4">
               <div className="space-y-1.5 flex-1">
                 <Label className="text-[10px] uppercase opacity-50 font-bold ml-1">Min</Label>
                 <Input 
                    type="number" 
                    placeholder="0" 
                    value={minPrice} 
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="h-11 rounded-xl bg-muted/30 border-none"
                 />
               </div>
               <div className="space-y-1.5 flex-1">
                 <Label className="text-[10px] uppercase opacity-50 font-bold ml-1">Max</Label>
                 <Input 
                    type="number" 
                    placeholder="1000" 
                    value={maxPrice} 
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="h-11 rounded-xl bg-muted/30 border-none"
                 />
               </div>
            </div>
            <Button onClick={applyPrice} className="w-full h-11 rounded-xl font-bold mt-2">
                Apply Price Filter
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Separator({ className }: { className?: string }) {
    return <div className={cn("h-px bg-muted w-full", className)} />
}
