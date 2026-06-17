"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useModal } from "@/hooks/use-modal";
import { get2FASecret, enable2FA, changePassword, deleteAccount } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import {
  Loader2,
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  Trash2,
  AlertTriangle,
} from "lucide-react";

export default function SecurityPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const { showError } = useModal();

  // ─── 2FA State ───────────────────────────────────────────────────────────────
  const [faLoading, setFaLoading] = useState(false);
  const [setupData, setSetupData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
  const [faToken, setFaToken] = useState("");

  // ─── Change Password State ────────────────────────────────────────────────────
  const [pwLoading, setPwLoading] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  // ─── Delete Account State ─────────────────────────────────────────────────────
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ─── 2FA Handlers ─────────────────────────────────────────────────────────────
  const handleStartSetup = async () => {
    setFaLoading(true);
    try {
      const res = await get2FASecret();
      if ("error" in res) showError("2FA Setup Failed", res.error || "An error occurred.");
      else setSetupData(res);
    } finally {
      setFaLoading(false);
    }
  };

  const handleVerifyAndEnable = async () => {
    if (!setupData) return;
    setFaLoading(true);
    try {
      const res = await enable2FA(setupData.secret, faToken);
      if ("error" in res) {
        showError("Activation Failed", res.error || "Failed to verify authenticator token.");
      } else {
        toast.success("Two-factor authentication enabled.");
        await update({ is2FAEnabled: true, is2FAVerified: true });
        setSetupData(null);
      }
    } finally {
      setFaLoading(false);
    }
  };

  // ─── Change Password Handler ──────────────────────────────────────────────────
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) {
      showError("Validation Failed", "The new passwords you entered do not match.");
      return;
    }
    setPwLoading(true);
    try {
      const res = await changePassword(currentPw, newPw);
      if ("error" in res) {
        showError("Update Refused", res.error || "Could not change password.");
      } else {
        toast.success("Password updated. Please log in again with your new credentials.");
        setCurrentPw("");
        setNewPw("");
        setConfirmPw("");
        await signOut({ callbackUrl: "/login" });
      }
    } finally {
      setPwLoading(false);
    }
  };

  // ─── Delete Account Handler ───────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      const res = await deleteAccount(deletePassword);
      if ("error" in res) {
        showError("Deletion Blocked", res.error || "Incorrect password or system error.");
      } else {
        toast.success("Account permanently deleted.");
        await signOut({ callbackUrl: "/" });
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl py-12 space-y-8">
      <div className="space-y-1">
        <h1 className="text-4xl font-black uppercase tracking-tight text-foreground">Security Settings</h1>
        <p className="text-muted-foreground">Manage your authentication protocols and account access.</p>
      </div>

      {/* ─── Two-Factor Authentication ─────────────────────────────────────── */}
      <Card className="rounded-3xl border-subtle shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            {session?.user.is2FAEnabled ? (
              <ShieldCheck className="w-6 h-6 text-primary" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-yellow-500" />
            )}
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight">Two-Factor Authentication</CardTitle>
              <CardDescription>Add an extra verification layer via authenticator app.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {session?.user.is2FAEnabled ? (
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-primary font-bold text-sm">
              ✓ Two-factor authentication is active on this account.
            </div>
          ) : !setupData ? (
            <Button onClick={handleStartSetup} disabled={faLoading} className="rounded-xl font-bold uppercase tracking-widest">
              {faLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enable 2FA
            </Button>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-2">
              <div className="flex flex-col items-center gap-4 p-6 bg-muted rounded-2xl">
                <p className="text-sm font-medium text-center">Scan with Google Authenticator, Authy, or similar:</p>
                <div className="bg-white p-2 rounded-xl border border-subtle">
                  <Image src={setupData.qrCodeUrl} alt="QR Code" width={200} height={200} />
                </div>
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Or enter manually:</p>
                  <code className="bg-background px-3 py-1.5 rounded-lg text-sm font-mono border border-subtle">{setupData.secret}</code>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Verification Code</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="000000"
                    value={faToken}
                    onChange={(e) => setFaToken(e.target.value)}
                    maxLength={6}
                    className="flex-1 h-12 rounded-xl"
                  />
                  <Button onClick={handleVerifyAndEnable} disabled={faLoading || faToken.length !== 6} className="rounded-xl font-bold">
                    {faLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Verify & Activate
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── Change Password ────────────────────────────────────────────────── */}
      <Card className="rounded-3xl border-subtle shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <KeyRound className="w-6 h-6 text-primary" />
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight">Change Password</CardTitle>
              <CardDescription>Update your access credentials. You will be signed out after.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Current Password</label>
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="h-12 rounded-xl border-subtle"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">New Password</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Min. 8 characters"
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="h-12 rounded-xl border-subtle"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Confirm New Password</label>
                <Input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  className="h-12 rounded-xl border-subtle"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={pwLoading}
              className="rounded-xl font-bold uppercase tracking-widest h-12 px-8"
            >
              {pwLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* ─── Danger Zone ─────────────────────────────────────────────────────── */}
      <Card className="rounded-3xl border-destructive/30 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Trash2 className="w-6 h-6 text-destructive" />
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight text-destructive">Danger Zone</CardTitle>
              <CardDescription>Permanently delete your account and all associated data. This cannot be undone.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!showDeleteConfirm ? (
            <Button
              variant="outline"
              onClick={() => setShowDeleteConfirm(true)}
              className="rounded-xl border-destructive/40 text-destructive hover:bg-destructive hover:text-white font-bold uppercase tracking-widest"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete My Account
            </Button>
          ) : (
            <div className="space-y-5 p-6 rounded-2xl bg-destructive/5 border border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-black text-sm uppercase tracking-tight text-destructive">Irreversible Action</p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Deleting your account permanently removes all your data including orders, profiles, and content. Confirm your password to proceed.
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Confirm Password</label>
                <Input
                  type="password"
                  placeholder="Enter your password to confirm"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  className="h-12 rounded-xl border-destructive/30 focus:border-destructive"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => { setShowDeleteConfirm(false); setDeletePassword(""); }}
                  className="rounded-xl font-bold"
                >
                  Cancel
                </Button>
                <Button
                  disabled={deleteLoading || !deletePassword}
                  onClick={handleDeleteAccount}
                  className="rounded-xl font-bold uppercase tracking-widest bg-destructive hover:bg-destructive/90 text-white"
                >
                  {deleteLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Permanently Delete Account
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
