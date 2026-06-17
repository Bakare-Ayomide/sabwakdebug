"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart } from "lucide-react";

interface ProductActionsProps {
  product: {
    id: string;
    name: string;
    price: number;
    image: string;
    vendorName: string;
    stockQty: number;
  };
}

export function ProductActions({ product }: ProductActionsProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const handleAddToCart = () => {
    addItem({
      ...product,
      quantity,
    });
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center border rounded-lg p-1 bg-muted/50">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-8 text-center font-medium">{quantity}</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setQuantity(Math.min(product.stockQty, quantity + 1))}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <span className="text-sm text-muted-foreground">
          {product.stockQty} units available
        </span>
      </div>
      <Button 
        onClick={handleAddToCart}
        size="lg" 
        className="w-full text-lg font-bold h-14"
        disabled={product.stockQty <= 0}
      >
        <ShoppingCart className="mr-2 h-5 w-5" />
        Add to Cart
      </Button>
    </div>
  );
}
