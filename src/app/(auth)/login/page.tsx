"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { useModal } from "@/hooks/use-modal";
import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Microscope, Lock, ArrowRight } from "lucide-react";
import Link from "next/link";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid clinical email." }),
  password: z.string().min(1, { message: "Security key is required." }),
});

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [loading, setLoading] = useState(false);
  const { showError } = useModal();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (res?.error) {
        showError("Access Denied", "Invalid credentials. Please verify your system email and security key.");
      } else {
        toast.success("Identity Verified. Portal Authorized.");
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (error) {
      showError("System Fault", "An unexpected error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-20 px-4 bg-background overflow-hidden relative">
      <Microscope className="absolute left-[-5%] top-1/2 -translate-y-1/2 w-96 h-96 text-primary/5 rotate-12 pointer-events-none" />

      <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 gap-0 border border-subtle bg-background rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/5 relative z-10">

        {/* Left Aspect: Branding */}
        <div className="bg-slate-900 text-white p-12 md:p-16 flex flex-col justify-between space-y-16">
          <div className="space-y-12">
            <Logo variant="green" width={140} height={40} className="brightness-125" />
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-[0.95]">
                Access <br /> The <span className="text-primary italic">Protocol.</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
                Authorized portal for clinical partners and verified consumers.
              </p>
            </div>
          </div>

          <div className="space-y-6 pt-10 border-t border-white/10">
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest opacity-70">
              <Lock className="w-4 h-4 text-primary" />
              <span>Encrypted Session Protocol Active</span>
            </div>
          </div>
        </div>

        {/* Right Aspect: Form */}
        <div className="p-12 md:p-16 flex flex-col justify-center">
          <div className="mb-10">
            <h3 className="text-2xl font-black uppercase tracking-tight">Identity Verification</h3>
            <p className="text-sm text-muted-foreground mt-2">Enter your credentials to synchronize with the network.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">System Email</FormLabel>
                    <FormControl>
                      <Input placeholder="user@sabiwakanatural.com" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Security Key</FormLabel>
                      <Link
                        href="/forgot-password"
                        className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 space-y-6 text-center">
                <Button type="submit" disabled={loading} className="w-full h-16 rounded-2xl font-black uppercase tracking-[0.15em] shadow-2xl shadow-primary/20 hover:bg-foreground transition-all gap-3">
                  {loading ? "Authorizing..." : "Initialize Session"}
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground font-bold">
                    New system user? <Link href="/register" className="text-primary hover:underline">Sync New Identity</Link>
                  </p>
                  <Link href="/apply" className="block text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 hover:text-primary transition-colors">
                    Provider/Lab Application Phase →
                  </Link>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[90vh] flex items-center justify-center bg-background"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
