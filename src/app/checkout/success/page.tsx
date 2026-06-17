"use client";

import { useEffect, useState, Suspense } from "react";
import { useCart } from "@/hooks/use-cart";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, ArrowRight, Loader2, Key } from "lucide-react";
import { getGuestOrderDetails, convertGuestToUser } from "@/app/actions/auth";
import { toast } from "sonner";
import { signIn } from "next-auth/react";

function CheckoutSuccessContent() {
  const { clearCart } = useCart();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const sessionId = searchParams.get("session_id");
  const reference = searchParams.get("reference") || searchParams.get("trxref");
  
  const orderId = sessionId || reference;

  const [guestEmail, setGuestEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingGuest, setCheckingGuest] = useState(true);

  useEffect(() => {
    if (orderId) {
      clearCart();
      // Check if it's a guest order
      getGuestOrderDetails(orderId).then((res) => {
        if (res?.isGuest && res.email) {
          setGuestEmail(res.email);
        }
        setCheckingGuest(false);
      });
    } else {
      setCheckingGuest(false);
    }
  }, [orderId, clearCart]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !password) return;
    
    setLoading(true);
    const res = await convertGuestToUser(orderId, password);
    if (res.error) {
      toast.error(res.error);
      setLoading(false);
      return;
    }

    toast.success("Account created successfully!");
    
    // Log the user in
    const signInRes = await signIn("credentials", {
      redirect: false,
      email: res.email,
      password,
    });

    if (signInRes?.error) {
      toast.error("Account created, but failed to log in automatically.");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="container py-24 flex items-center justify-center flex-col gap-8 max-w-xl mx-auto">
      <Card className="w-full border-none shadow-2xl overflow-hidden">
        <div className="bg-primary/5 p-8 flex justify-center">
          <CheckCircle2 className="w-20 h-20 text-primary animate-in zoom-in duration-500" />
        </div>
        <CardHeader className="text-center space-y-2 pt-8">
          <CardTitle className="text-3xl font-bold">Payment Successful!</CardTitle>
          <p className="text-muted-foreground">
            Thank you for your order. We&apos;ve sent a confirmation email to your inbox.
          </p>
        </CardHeader>
        <CardContent className="space-y-6 text-center">
          <div className="p-4 rounded-xl bg-muted/50 border border-dashed flex items-center justify-center gap-2">
            <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">Order ID:</span>
            <code className="text-sm font-bold text-primary">{orderId ? orderId.slice(-10) : "Processing..."}</code>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <Link href="/products" className="w-full">
              <Button variant="outline" className="h-12 w-full">
                Continue Shopping
              </Button>
            </Link>
            <Link href={guestEmail ? "#" : "/dashboard"} className="w-full">
              <Button className="h-12 w-full" variant={guestEmail ? "secondary" : "default"}>
                Track Order
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          <p className="text-xs text-muted-foreground pt-4">
            If you have any questions, please contact our support team at <a href="mailto:support@sabiwakanatural.com" className="underline">support@sabiwakanatural.com</a>
          </p>
        </CardContent>
      </Card>

      {!checkingGuest && guestEmail && (
        <Card className="w-full border-primary/20 shadow-xl bg-primary/5 animate-in slide-in-from-bottom-4 duration-500 fade-in">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" />
              Complete Your Account
            </CardTitle>
            <CardDescription>
              Set a password for <strong>{guestEmail}</strong> to easily track this order and speed up future checkouts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Create a secure password"
                  className="h-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 font-bold" 
                disabled={loading || password.length < 8}
              >
                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                Save Password & Continue
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="container py-24 flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
