"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Microscope, ShieldCheck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resetPassword } from "@/app/actions/auth";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!token) {
      setError("Invalid or missing reset token.");
      return;
    }

    setLoading(true);
    const res = await resetPassword(token, newPassword);
    setLoading(false);

    if ("error" in res) {
      setError(res.error!);
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/login"), 3000);
    }
  }

  if (!token) {
    return (
      <div className="p-8 rounded-3xl border border-destructive/20 bg-destructive/5 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-destructive mx-auto" />
        <h3 className="text-xl font-black uppercase tracking-tight text-destructive">Invalid Token</h3>
        <p className="text-muted-foreground text-sm">This reset link is missing a token. Please request a new one.</p>
        <Link href="/forgot-password">
          <Button variant="outline" className="rounded-xl font-bold uppercase tracking-widest">
            Request New Link
          </Button>
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="p-8 rounded-3xl border border-primary/20 bg-primary/5 text-center space-y-4 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-black uppercase tracking-tight">Credentials Updated</h3>
        <p className="text-muted-foreground text-sm font-medium">
          Your password has been successfully reset. Redirecting to the portal…
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-8 rounded-3xl border border-subtle bg-background shadow-2xl shadow-primary/5 space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
          New Password
        </label>
        <Input
          type="password"
          required
          minLength={8}
          placeholder="Minimum 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="h-14 rounded-2xl border-subtle font-medium"
        />
      </div>

      <div className="space-y-2">
        <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
          Confirm Password
        </label>
        <Input
          type="password"
          required
          minLength={8}
          placeholder="Re-enter new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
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
        {loading ? "Updating..." : "Authorize New Password"}
      </Button>

      <p className="text-center text-xs text-muted-foreground font-bold">
        Remembered your credentials?{" "}
        <Link href="/login" className="text-primary hover:underline">
          Return to Portal
        </Link>
      </p>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[90vh] flex items-center justify-center py-20 px-4 bg-background overflow-hidden relative">
      <Microscope className="absolute right-[-5%] top-1/2 -translate-y-1/2 w-96 h-96 text-primary/5 -rotate-12 pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.25em] mb-4">
            <Microscope className="w-3 h-3" />
            <span>Credential Reset</span>
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tight text-foreground leading-[0.95]">
            New <br />
            <span className="text-primary italic">Password.</span>
          </h1>
          <p className="text-muted-foreground font-medium">
            Enter a strong new password to secure your clinical account.
          </p>
        </div>

        <React.Suspense fallback={<div className="h-64 rounded-3xl border border-subtle animate-pulse bg-muted/30" />}>
          <ResetPasswordForm />
        </React.Suspense>
      </div>
    </div>
  );
}
