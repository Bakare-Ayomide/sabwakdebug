"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { submitVendorApplication } from "@/app/actions/vendor";
import { toast } from "sonner";
import { CheckCircle2, Microscope, ShieldCheck, Beaker, Globe } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/common/logo";

const formSchema = z.object({
  storeName: z.string().min(2, "Laboratory name must be at least 2 characters."),
  legalName: z.string().min(2, "Legal business entity must be at least 2 characters."),
  contactEmail: z.string().email("Please enter a valid clinical email."),
  description: z.string().min(20, "Please provide a detailed laboratory focus (min 20 chars)."),
});

export default function VendorApplyPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      storeName: "",
      legalName: "",
      contactEmail: "",
      description: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    const result = await submitVendorApplication(values);
    setLoading(false);

    if (result.success) {
      setIsSubmitted(true);
      toast.success("Clinical application submitted.");
    } else {
      toast.error(result.error);
    }
  }

  if (isSubmitted) {
    return (
      <div className="container min-h-[80vh] py-24 flex items-center justify-center">
        <div className="max-w-xl w-full border border-subtle bg-background rounded-[3rem] p-16 space-y-10 text-center shadow-2xl shadow-primary/5 animate-in fade-in slide-in-from-bottom-8 duration-700">
           <div className="mx-auto w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary group animate-pulse">
             <CheckCircle2 className="w-10 h-10" />
           </div>
           <div className="space-y-4">
             <h1 className="text-4xl font-black uppercase tracking-tight">Sync Initiated</h1>
             <p className="text-muted-foreground text-lg leading-relaxed">
               Your laboratory application is now in the **Tertiary Verification Phase**. 
               Our staff will review your pharmaceutical credentials and contact you within 48 operational hours.
             </p>
           </div>
           <div className="pt-6">
             <Link href="/">
               <Button variant="outline" className="h-14 px-10 rounded-2xl font-black uppercase tracking-widest border-subtle hover:bg-foreground hover:text-background transition-all">
                 Return to Hub
               </Button>
             </Link>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-24 max-w-5xl">
      <div className="flex flex-col items-center text-center space-y-8 mb-20">
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest">
           <Microscope className="w-3.5 h-3.5" />
           <span>Provider Protocol</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight uppercase leading-[0.9]">
            Partner with <br /><span className="text-primary italic">SabiWaka Labs</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
          Integrate your pharmaceutical distribution into Nigeria's most rigorous clinical marketplace.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        <div className="lg:col-span-7">
          <div className="border border-subtle rounded-[2.5rem] bg-background shadow-2xl shadow-primary/5 overflow-hidden">
            <div className="p-10 border-b border-subtle bg-muted/10">
              <h3 className="text-2xl font-black uppercase tracking-tight">Institutional Application</h3>
              <p className="text-sm text-muted-foreground">All credentials must undergo pharmacological validation.</p>
            </div>
            <CardContent className="p-10">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <FormField
                      control={form.control}
                      name="storeName"
                      render={({ field }: { field: any }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Laboratory Name</FormLabel>
                          <FormControl>
                            <Input placeholder="BioHealth Network" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/10" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }: { field: any }) => (
                        <FormItem className="space-y-3">
                          <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Clinical Email</FormLabel>
                          <FormControl>
                            <Input placeholder="admin@lab.com" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/10" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="legalName"
                    render={({ field }: { field: any }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Legal Entity Identifier</FormLabel>
                        <FormControl>
                          <Input placeholder="BioHealth Solutions LTD" className="h-14 rounded-2xl border-subtle focus:ring-primary/20 bg-muted/10" {...field} />
                        </FormControl>
                        <FormDescription className="text-[10px] uppercase font-bold tracking-wider opacity-50">Registration documents required for subsequent phases.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }: { field: any }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest opacity-60">Clinical Focus</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Detail your pharmacological extract specialty and distribution methods..." 
                            className="min-h-[160px] rounded-3xl border-subtle focus:ring-primary/20 bg-muted/10 p-6 leading-relaxed" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={loading} className="w-full h-16 text-lg font-black uppercase tracking-[0.15em] rounded-2xl shadow-2xl shadow-primary/20 hover:bg-foreground hover:text-white transition-all">
                    {loading ? "Transmitting..." : "Execute Application"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="border border-subtle bg-slate-900 text-white rounded-[2.5rem] p-10 space-y-12">
            <div className="space-y-10">
              <Logo variant="purple" width={48} height={48} className="brightness-125" />
              <div className="space-y-4">
                <h3 className="text-3xl font-black uppercase tracking-tight">The Lab Benefit</h3>
                <p className="text-slate-400 leading-relaxed font-medium">
                  By integrating with SabiWaka, you gain access to a centralized distribution network while maintaining absolute product stewardship.
                </p>
              </div>
              
              <div className="grid gap-6">
                {[
                  { label: "IP Protection protocol", icon: ShieldCheck },
                  { label: "Cold-chain distribution sync", icon: Globe },
                  { label: "Direct-to-clinic pipelines", icon: Microscope },
                  { label: "Tertiary-phase validation", icon: Beaker },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest opacity-80">
                    <div className="h-10 w-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center">
                       <item.icon className="w-5 h-5" />
                    </div>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-2 border-dashed border-subtle bg-muted/10 rounded-[2rem] p-8 space-y-6">
             <div className="space-y-2">
                <h4 className="font-black uppercase tracking-widest text-xs">Active Registry?</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  If you are already part of the laboratory network, access your centralized dashboard below.
                </p>
             </div>
             <Link href="/login" className="block">
                <Button variant="outline" className="w-full border-subtle rounded-xl font-black uppercase tracking-widest h-12 text-xs">
                    Lab Portal Access
                </Button>
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
