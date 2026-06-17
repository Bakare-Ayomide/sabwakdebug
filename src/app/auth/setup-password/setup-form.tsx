"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setupConsultantPassword } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { signIn } from "next-auth/react";

export function SetupForm({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      setLoading(false);
      return;
    }

    const res = await setupConsultantPassword(token, password);

    if (res.error) {
      toast.error(res.error);
      setLoading(false);
    } else {
      toast.success("Password set successfully! Logging you in...");
      // Immediately log them in so they don't have to re-enter the new password right away.
      // We don't have the email here easily without another query, so we'll just redirect to login with a success message,
      // or we can just redirect to /login and let them type it.
      setTimeout(() => {
        router.push("/login?setup=success");
      }, 1500);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-muted-foreground">New Password</Label>
        <Input 
          id="password" 
          name="password" 
          type="password" 
          required 
          minLength={8}
          className="rounded-xl h-12 px-4" 
          placeholder="••••••••"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Confirm Password</Label>
        <Input 
          id="confirmPassword" 
          name="confirmPassword" 
          type="password" 
          required 
          minLength={8}
          className="rounded-xl h-12 px-4" 
          placeholder="••••••••"
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full h-14 rounded-xl font-bold uppercase tracking-widest gap-2 shadow-lg shadow-primary/20 mt-4">
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
          <>
            Complete Setup
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </Button>
    </form>
  );
}
