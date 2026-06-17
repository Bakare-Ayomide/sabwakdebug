import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

import { SetupForm } from "./setup-form";
import { Logo } from "@/components/common/logo";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SetupPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token;

  if (!token) {
    redirect("/login");
  }

  // Verify the token
  const user = await prisma.user.findUnique({
    where: { passwordResetToken: token },
    include: { consultantProfile: true },
  });

  const isExpired = user?.passwordResetExpires ? user.passwordResetExpires < new Date() : true;

  if (!user || isExpired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20 p-4">
        <div className="w-full max-w-md bg-background rounded-3xl p-8 border border-subtle shadow-2xl text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black uppercase tracking-tight">Invalid Link</h1>
            <p className="text-muted-foreground text-sm">
              This setup link is invalid or has expired. Please contact the platform administrator to issue a new magic link.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/20 p-4">
      <div className="mb-8">
        <Logo className="text-3xl" />
      </div>
      <div className="w-full max-w-md bg-background rounded-3xl p-8 border border-subtle shadow-2xl">
        <div className="space-y-2 text-center mb-8">
          <h1 className="text-2xl font-black uppercase tracking-tight text-primary">Secure Setup</h1>
          <p className="text-muted-foreground text-sm">
            Welcome, <strong>{user.name}</strong>. Please set a secure password to activate your consultant account.
          </p>
        </div>
        <SetupForm token={token} />
      </div>
    </div>
  );
}
