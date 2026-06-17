"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { toast } from "sonner";

const IN_HOUSE_VENDOR_NAME = "SabiWaka Natural";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | string | { toString(): string };
    images: { cloudinaryId: string }[];
    vendor: {
      storeName: string;
      slug: string;
      accentColour: string | null;
    } | null;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const vendorName = product.vendor?.storeName || IN_HOUSE_VENDOR_NAME;
  const vendorAccent = product.vendor?.accentColour || "var(--primary)";
  const imageUrl = product.images[0]?.cloudinaryId 
    ? `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_600,w_600/v1/${product.images[0].cloudinaryId}`
    : "/placeholder-product.png";

  const onAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
      image: imageUrl,
      vendorName,
    });
    toast.success(`${product.name} added to protocol`);
  };

  return (
    <Card className="overflow-hidden group transition-all duration-500 border border-subtle bg-background hover:border-primary/40 rounded-[2rem]">
      <Link href={`/products/${product.slug}`}>
        <CardHeader className="p-0 border-b border-subtle relative overflow-hidden aspect-square">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute top-4 left-4 z-10">
                <Badge 
                variant="outline" 
                className="text-[9px] font-black uppercase tracking-[0.15em] h-6 px-3 bg-background/80 backdrop-blur-sm border-subtle"
                style={{ 
                    color: vendorAccent
                }}
                >
                {vendorName}
                </Badge>
            </div>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-1">
            <h3 className="font-black text-xl uppercase tracking-tighter line-clamp-1 group-hover:text-primary transition-colors">
                {product.name}
            </h3>
            <div className="flex items-center gap-1.5 grayscale opacity-60">
                <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-2.5 h-2.5 fill-foreground text-foreground" />
                    ))}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">Validated</span>
            </div>
          </div>
          
          <div className="flex items-baseline justify-between pt-2">
             <span className="text-2xl font-black tracking-tighter">${Number(product.price).toFixed(2)}</span>
             <Button 
                size="sm" 
                onClick={onAddToCart} 
                className="h-10 w-10 rounded-xl p-0 shadow-2xl shadow-primary/20"
             >
                <ShoppingCart className="w-4 h-4" />
             </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
