"use client";

import * as React from "react";
import Link from "next/link";
import { Microscope, ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestPasswordReset } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await requestPasswordReset(email);
    setLoading(false);

    if ("error" in res) {
      setError(res.error!);
    } else {
      setSubmitted(true);
    }
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-20 px-4 bg-background overflow-hidden relative">
      <Microscope className="absolute right-[-5%] top-1/2 -translate-y-1/2 w-96 h-96 text-primary/5 -rotate-12 pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        {/* Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.25em] mb-4">
            <Microscope className="w-3 h-3" />
            <span>Recovery Protocol</span>
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tight text-foreground leading-[0.95]">
            Reset <br />
            <span className="text-primary italic">Credentials.</span>
          </h1>
          <p className="text-muted-foreground font-medium">
            Enter your registered email address. If an account exists, a secure recovery link will be transmitted.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 rounded-3xl border border-primary/20 bg-primary/5 space-y-4 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <MailCheck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight">Transmission Sent</h3>
            <p className="text-muted-foreground text-sm font-medium">
              If a matching account was found, a recovery link has been dispatched to <strong>{email}</strong>. Please check your inbox within the next hour.
            </p>
            <Link href="/login">
              <Button variant="outline" className="rounded-xl font-bold uppercase tracking-widest mt-4">
                Return to Portal
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 rounded-3xl border border-subtle bg-background shadow-2xl shadow-primary/5 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                Email Protocol
              </label>
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-14 rounded-2xl border-subtle font-medium"
              />
            </div>

            {error && (
              <p className="text-destructive text-xs font-bold uppercase tracking-tight bg-destructive/5 p-3 rounded-xl border border-destructive/20">
                {error}
              </p>
            )}

            <Button
              disabled={loading}
              className="w-full h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-primary/20"
            >
              {loading ? "Transmitting..." : "Send Recovery Link"}
            </Button>

            <p className="text-center text-xs text-muted-foreground font-bold">
              Remembered your credentials?{" "}
              <Link href="/login" className="text-primary hover:underline">
                Return to Portal
              </Link>
            </p>
          </form>
        )}

        <Link
          href="/login"
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Login
        </Link>
      </div>
    </div>
  );
}
