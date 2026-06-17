import { getProducts } from "@/lib/products";
import { ProductCard } from "@/components/products/product-card";
import { getCategories } from "@/app/actions/admin";
import { getPublicVendors } from "@/lib/vendors";
import { ProductFilters } from "@/components/products/product-filters";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; vendor?: string; minPrice?: string; maxPrice?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const [products, categories, vendors] = await Promise.all([
    getProducts({
      category: resolvedSearchParams.category,
      vendor: resolvedSearchParams.vendor,
      minPrice: resolvedSearchParams.minPrice ? parseFloat(resolvedSearchParams.minPrice) : undefined,
      maxPrice: resolvedSearchParams.maxPrice ? parseFloat(resolvedSearchParams.maxPrice) : undefined,
    }),
    getCategories(),
    getPublicVendors(),
  ]);

  return (
    <div className="container py-12 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Pharmaceutical Grade Supplements</h1>
          <p className="text-muted-foreground">Scientifically formulated for maximum efficacy and purity.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2 h-10 rounded-xl px-4 font-bold">
            <SlidersHorizontal className="w-4 h-4" />
            Sort
          </Button>
          <Suspense fallback={<Button variant="outline" size="sm" className="gap-2 h-10 rounded-xl px-4 font-bold opacity-50 animate-pulse">Filter...</Button>}>
            <ProductFilters categories={categories} vendors={vendors} />
          </Suspense>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {products.length === 0 && (
          <div className="col-span-full py-20 text-center border rounded-2xl bg-muted/20">
            <p className="text-muted-foreground">No products found for the selected criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
