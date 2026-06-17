import { getProducts } from "@/lib/products";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Microscope } from "lucide-react";

export async function FeaturedProducts() {
  const products = await getProducts({ limit: 4 });

  if (products.length === 0) return null;

  return (
    <section className="container px-4 py-24 border-t border-subtle">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-16">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
             <Microscope className="w-3 h-3" />
             <span>Validated Inventory</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight uppercase">Precision Pharmaceuticals</h2>
          <p className="text-muted-foreground mt-2 max-w-xl text-lg font-medium leading-relaxed">
            SabiWaka integrates tertiary-phase clinical data with high-bioavailability extraction to ensure molecular purity in every batch.
          </p>
        </div>
        <Link href="/products" className="hidden md:block">
          <Button variant="outline" className="h-12 px-8 rounded-xl gap-3 font-black uppercase tracking-widest border-subtle hover:bg-foreground hover:text-background transition-all group">
            All Products
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="mt-16 text-center md:hidden">
        <Link href="/products">
          <Button className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-primary/20">
            All Products
          </Button>
        </Link>
      </div>
    </section>
  );
}
