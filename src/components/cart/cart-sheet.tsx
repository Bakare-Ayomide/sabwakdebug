"use client";

import { useCart } from "@/hooks/use-cart";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ShoppingBag, X, Plus, Minus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function CartSheet() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="relative group">
            <ShoppingBag className="h-5 w-5 group-hover:text-primary transition-colors" />
            {items.length > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center animate-in zoom-in duration-300">
                {items.reduce((acc, item) => acc + item.quantity, 0)}
              </span>
            )}
          </Button>
        }
      />
      <SheetContent className="flex w-full flex-col p-4 sm:max-w-lg sm:p-6 border-l-primary/10">
        <SheetHeader className="px-1">
          <SheetTitle className="flex items-center gap-2">
            Your Cart {items.length > 0 && `(${items.length})`}
          </SheetTitle>
        </SheetHeader>
        {items.length > 0 ? (
          <>
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto pr-2 py-6 font-sans">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="relative aspect-square h-20 w-20 min-w-fit overflow-hidden rounded-xl border bg-muted">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col self-center">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm line-clamp-1">{item.name}</h4>
                      <p className="font-bold text-sm">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mb-4 uppercase tracking-tighter">
                      {item.vendorName}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-full"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4 pr-6 pb-6">
              <Separator />
              <div className="space-y-1.5 text-sm">
                <div className="flex">
                  <span className="flex-1">Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex">
                  <span className="flex-1">Tax</span>
                  <span>Calculated at checkout</span>
                </div>
                <div className="flex font-bold text-lg pt-2">
                  <span className="flex-1">Total</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>
              <SheetFooter>
                <Link href="/checkout" className="w-full">
                  <Button className="w-full h-12 text-md font-bold">
                    Proceed to Checkout
                  </Button>
                </Link>
              </SheetFooter>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center space-y-4">
            <div className="bg-muted p-4 rounded-full">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            </div>
            <p className="text-xl font-semibold">Your cart is empty</p>
            <Link href="/products">
              <Button variant="link" className="text-primary">
                Start shopping
              </Button>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
