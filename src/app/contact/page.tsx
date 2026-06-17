"use client";

import * as React from "react";
import { Mail, MapPin, Phone, MessageSquare, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactForm } from "@/app/actions/contact";
import { organizationContacts } from "@/lib/contact";

export default function ContactPage() {
  const { email, offices } = organizationContacts;

  return (
    <div className="flex flex-col gap-24 pb-24">
      {/* Hero Section */}
      <section className="py-24 border-b border-subtle bg-muted/10">
        <div className="container px-4">
          <div className="max-w-3xl space-y-6 text-center mx-auto">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase">Channel Support</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              For professional inquiries, clinical partnerships, or logistics assistance,
              please connect with our centralized communication hub.
            </p>
          </div>
        </div>
      </section>

      <section className="container px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Contact Details */}
          <div className="space-y-12">
            <div className="space-y-4">
              <h3 className="text-2xl font-bold uppercase tracking-tight">Direct Access</h3>
              <p className="text-muted-foreground">Select the protocol that best matches your inquiry type.</p>
            </div>

            <div className="grid gap-6">
              {[
                {
                  label: "General Inquiry",
                  value: email,
                  sub: "Response within 24 operational hours.",
                  icon: Mail
                },
                {
                  label: offices.unitedStates.label,
                  value: offices.unitedStates.singleLineAddress,
                  sub: `Phone: ${offices.unitedStates.phone}`,
                  icon: MapPin
                },
                {
                  label: offices.nigeria.label,
                  value: offices.nigeria.singleLineAddress,
                  sub: `Phone: ${offices.nigeria.phone}`,
                  icon: Phone
                }
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-3xl border border-subtle hover:bg-muted/30 transition-colors flex gap-6 items-start">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{item.label}</p>
                    <p className="font-bold text-lg">{item.value}</p>
                    <p className="text-xs text-muted-foreground">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 text-white space-y-6">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary" />
                <span className="font-bold uppercase tracking-widest text-xs">Operational Cycle</span>
              </div>
              <div className="space-y-2 text-sm opacity-80 font-medium">
                <p className="flex justify-between"><span>Monday — Friday:</span> 08:00 - 18:00 WAT</p>
                <p className="flex justify-between"><span>Saturday:</span> 09:00 - 13:00 WAT</p>
                <p className="flex justify-between"><span>Sunday:</span> Closed for Sterilization</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="p-10 rounded-[2.5rem] border border-subtle bg-background shadow-2xl shadow-primary/5">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}

function ContactForm() {
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<{ success: boolean, message?: string, error?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setResult(null);

    const formData = new FormData(e.currentTarget);
    const res = await submitContactForm(formData);

    setPending(false);
    setResult(res);
    if (res.success) {
      (e.target as HTMLFormElement).reset();
    }
  }

  if (result?.success) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <MessageSquare className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-black uppercase tracking-tight">Synchronized</h3>
          <p className="text-muted-foreground max-w-xs mx-auto font-medium">
            {result.message}
          </p>
        </div>
        <Button variant="outline" onClick={() => setResult(null)} className="rounded-xl px-8 uppercase font-bold tracking-widest">
          New Transmission
        </Button>
      </div>
    )
  }

  return (
    <form className="space-y-8" onSubmit={handleSubmit}>
      <div className="space-y-6">
        {/* Honeypot field - Invisible to humans */}
        <div className="hidden" aria-hidden="true">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
            Full Name
            <Input name="name" required placeholder="Johnathan Doe" className="h-14 rounded-2xl border-subtle mt-2 font-medium capitalize" />
          </div>
          <div className="space-y-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
            Email Protocol
            <Input name="email" type="email" required placeholder="john@example.com" className="h-14 rounded-2xl border-subtle mt-2 font-medium" />
          </div>
        </div>

        <div className="space-y-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
          Inquiry Purpose
          <Input name="purpose" required placeholder="Clinical Partnership / Wholesale / Support" className="h-14 rounded-2xl border-subtle mt-2 font-medium" />
        </div>

        <div className="space-y-2 text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">
          Brief Details
          <Textarea name="message" required placeholder="Please provide your system context..." className="min-h-[160px] rounded-2xl border-subtle mt-2 font-medium" />
        </div>
      </div>

      {result?.error && (
        <p className="text-destructive text-xs font-bold uppercase tracking-tight bg-destructive/5 p-3 rounded-xl border border-destructive/20">
          {result.error}
        </p>
      )}

      <Button disabled={pending} size="xl" className="w-full text-lg uppercase font-black tracking-widest h-16 rounded-2xl shadow-2xl shadow-primary/20">
        {pending ? "Transmitting..." : "Execute Transmission"}
      </Button>

      <p className="text-center text-[10px] text-muted-foreground font-bold tracking-widest uppercase opacity-60">
        End-to-End Encryption Enabled
      </p>
    </form>
  )
}
