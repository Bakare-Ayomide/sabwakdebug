"use client";

import { useState } from "react";
import { useCart } from "@/hooks/use-cart";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useModal } from "@/hooks/use-modal";
import { Loader2, ShoppingBag, ShieldCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CheckoutPage() {
  const items = useCart((state) => state.items);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [guestEmail, setGuestEmail] = useState("");
  const [country, setCountry] = useState("US");
  const { showError } = useModal();

  const onCheckout = async () => {
    if (!session && !guestEmail) {
      showError("Contact Required", "Please enter an email address to continue as guest or login to access the portal.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = country === "US" ? "/api/checkout" : "/api/paystack/initialize";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items,
          guestEmail: session?.user?.email || guestEmail,
          country,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        window.location.href = data.url;
      } else {
        showError("Gateway Refused", data.message || "The settlement gateway refused the connection.");
      }
    } catch (error) {
      showError("System Fault", "An unexpected network error occurred while reaching the payment gateway.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
        <Button nativeButton={false} render={<a href="/products">Browse Products</a>} />
      </div>
    );
  }

  return (
    <div className="container py-12 px-4 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter mb-2">Checkout</h1>
            <p className="text-muted-foreground uppercase text-xs font-bold tracking-widest">Protocol: Secure Settlement Transfer</p>
          </div>

          <Card className="border-none shadow-md">
            <CardHeader>
              <CardTitle className="text-lg uppercase tracking-tight">Checkout Details</CardTitle>
              <CardDescription>Required for order confirmation and settlement routing.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!session && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Email Address</label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      className="h-12 rounded-xl"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                  </div>
                  <div className="text-sm font-semibold mb-4">
                    Existing account? <a href="/login" className="text-primary hover:underline">Access Portal</a>
                  </div>
                </>
              )}
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Shipping Country</label>
                <Select value={country} onValueChange={(val) => val && setCountry(val)}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">United States</SelectItem>
                    <SelectItem value="NG">Nigeria</SelectItem>
                    <SelectItem value="GB">United Kingdom</SelectItem>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="OTHER">Other Countries</SelectItem>
                  </SelectContent>
                </Select>
                {country !== "US" && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Non-US orders will be processed securely via Paystack in your local currency equivalent.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 space-y-4">
            <div className="flex gap-4">
              <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-bold text-primary mb-1">
                  {country === "US" ? "Stripe" : "Paystack"} Gateway Security
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  All transactions are encrypted and processed securely by {country === "US" ? "Stripe" : "Paystack"}. We do not store or process your sensitive payment information.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg">Order Integrity Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm border-b border-subtle pb-4">
                  <div className="space-y-1">
                    <p className="font-bold">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="pt-2 flex justify-between items-center text-xl font-black">
                <span>Total Amount</span>
                <span className="text-primary">${subtotal.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          <Button
            size="xl"
            className="w-full text-lg font-bold h-20 rounded-3xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-transform"
            onClick={onCheckout}
            disabled={loading}
          >
            {loading ? <Loader2 className="mr-2 h-6 w-6 animate-spin" /> : <ShoppingBag className="mr-2 h-6 w-6" />}
            Proceed to Secure Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
