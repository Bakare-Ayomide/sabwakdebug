import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, Truck, RotateCcw, Building2, Sparkles } from "lucide-react";
import { ProductActions } from "@/components/products/product-actions";
import { ProductCard } from "@/components/products/product-card";

const IN_HOUSE_VENDOR_NAME = "SabiWaka Natural";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.id,
    product.categories.map(c => c.id)
  );

  const mainImageUrl = product.images.find((img) => img.isCover)?.cloudinaryId
    ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_800,w_800/v1/${product.images.find((img) => img.isCover)!.cloudinaryId}`
    : "/placeholder-product.png";
  const vendorName = product.vendor?.storeName || IN_HOUSE_VENDOR_NAME;
  const vendorAccent = product.vendor?.accentColour || "currentColor";

  return (
    <div className="container py-12 px-4 space-y-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            image: product.images.map(img => `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${img.cloudinaryId}`),
            description: product.description,
            offers: {
              "@type": "Offer",
              url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://sabiwakanatural.com'}/products/${product.slug}`,
              priceCurrency: "USD",
              price: product.price,
              availability: product.stockQty > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
            },
            brand: {
              "@type": "Brand",
              name: vendorName
            }
          })
        }}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square relative rounded-3xl overflow-hidden border bg-muted/50">
            <Image
              src={mainImageUrl}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {product.images.map((img) => (
              <div key={img.id} className="aspect-square relative rounded-xl overflow-hidden border bg-muted/50 cursor-pointer hover:opacity-80 transition-opacity">
                <Image
                  src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_200,w_200/v1/${img.cloudinaryId}`}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="px-3 py-1 font-semibold"
                style={{
                  borderColor: vendorAccent,
                  color: vendorAccent
                }}
              >
                <Building2 className="w-3 h-3 mr-1" />
                {vendorName}
              </Badge>
              {product.stockQty > 0 ? (
                <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">In Stock</Badge>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">${Number(product.price).toFixed(2)}</p>
          </div>

          <ProductActions
            product={{
              id: product.id,
              name: product.name,
              price: Number(product.price),
              image: mainImageUrl,
              vendorName,
              stockQty: product.stockQty
            }}
          />

          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="flex flex-col items-center text-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Quality Guaranteed</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <Truck className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Global Shipping</span>
            </div>
            <div className="flex flex-col items-center text-center gap-2">
              <RotateCcw className="w-5 h-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest">30-Day Returns</span>
            </div>
          </div>

          <Tabs defaultValue="details" className="mt-8">
            <TabsList className="bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="details" className="rounded-lg">Details</TabsTrigger>
              <TabsTrigger value="ingredients" className="rounded-lg">Ingredients</TabsTrigger>
              <TabsTrigger value="facts" className="rounded-lg">Supplement Facts</TabsTrigger>
            </TabsList>
            <Card className="mt-4 border-none shadow-none bg-muted/30">
              <CardContent className="pt-6">
                <TabsContent value="details" className="mt-0">
                  <div className="prose prose-slate dark:prose-invert max-w-none">
                    {product.description}
                  </div>
                </TabsContent>
                <TabsContent value="ingredients" className="mt-0">
                  <p className="text-muted-foreground leading-relaxed">
                    {product.ingredients || "No ingredients specified."}
                  </p>
                </TabsContent>
                <TabsContent value="facts" className="mt-0">
                  <div className="p-4 border-2 border-foreground bg-white dark:bg-black text-foreground font-sans">
                    <h4 className="text-xl font-black border-b-8 border-foreground pb-1 mb-2">Supplement Facts</h4>
                    <p className="text-sm font-medium">{product.supplementFacts || "Consult label for details."}</p>
                  </div>
                </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-8 pt-8 border-t">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="text-2xl font-bold tracking-tight">Frequently Bought Together</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
