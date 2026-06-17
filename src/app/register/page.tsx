"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { registerUser } from "@/app/actions/register";
import { toast } from "sonner";
import { useModal } from "@/hooks/use-modal";
import { ShieldCheck, ArrowRight, Microscope, Lock } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { useRouter } from "next/navigation";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Please enter a valid clinical email."),
  password: z.string().min(8, "Security protocol requires at least 8 characters."),
});

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showError } = useModal();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    setLoading(true);
    const result = await registerUser(values);
    setLoading(false);

    if (result.success) {
      toast.success("Identity initialized. Accessing portal...");
      router.push("/login");
    } else {
      showError("Initialization Failed", result.error || "An unexpected error occurred during network sync.");
    }
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-20 px-4 bg-background overflow-hidden relative">
      {/* Bio-Mark Background Element */}
      <Microscope className="absolute right-[-5%] top-1/2 -translate-y-1/2 w-96 h-96 text-primary/5 -rotate-12 pointer-events-none" />

      <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 gap-0 border border-subtle bg-background rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/5 relative z-10">

        {/* Left Aspect: Branding & Info */}
        <div className="bg-slate-900 text-white p-12 md:p-16 flex flex-col justify-between space-y-16">
          <div className="space-y-12">
            <Logo variant="green" width={140} height={40} className="brightness-125" />
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-[0.95]">
                Initialize <br /> Your <span className="text-primary italic">Protocol.</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed max-w-sm">
                Join a synchronized network of pharmaceutical-grade health management.
              </p>
            </div>
          </div>

          <div className="space-y-6 pt-10 border-t border-white/10">
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest opacity-70">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>End-to-End Clinical Encryption</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              By initializing your identity, you agree to the SabiWaka Usage Charter and Data Protocols.
            </p>
          </div>
        </div>

        {/* Right Aspect: Form */}
        <div className="p-12 md:p-16 flex flex-col justify-center">
          <div className="mb-10">
            <h3 className="text-2xl font-black uppercase tracking-tight">Identity Setup</h3>
            <p className="text-sm text-muted-foreground mt-2">Enter your system credentials to synchronize.</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Full Identity</FormLabel>
                    <FormControl>
                      <Input placeholder="Johnathan Doe" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Security Key</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/20" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 space-y-6 text-center">
                <Button type="submit" disabled={loading} className="w-full h-16 rounded-2xl font-black uppercase tracking-[0.15em] shadow-2xl shadow-primary/20 hover:bg-foreground transition-all gap-3">
                  {loading ? "Initializing..." : "Activate Account"}
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <p className="text-xs text-muted-foreground font-bold">
                  Already part of the network? <Link href="/login" className="text-primary hover:underline">Access Portal</Link>
                </p>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
