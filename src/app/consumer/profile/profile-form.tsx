"use client";

import { useState } from "react";
import { updateProfile } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useModal } from "@/hooks/use-modal";
import { toast } from "sonner";
import { UserCircle, Save, Loader2, Mail } from "lucide-react";
import { useRouter } from "next/navigation";

export function ProfileForm({ initialData }: { initialData: any }) {
  const [isPending, setIsPending] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData.name || "",
    bio: initialData.bio || "",
  });
  const { showError, showSuccess } = useModal();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsPending(true);

    try {
      const res = await updateProfile(formData);

      if (res.error) {
        showError("Profile Update Failed", res.error);
      } else {
        showSuccess("Profile Updated", "Your profile details have been successfully updated.");
        router.refresh();
      }
    } catch (error) {
      showError("System Error", "An unexpected network error occurred while communicating with the identity server.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
      <CardHeader className="bg-primary/5 flex flex-row items-center gap-4">
        <div className="p-3 bg-background rounded-xl shadow-sm">
          <UserCircle className="w-6 h-6 text-primary" />
        </div>
        <div>
          <CardTitle className="text-xl font-black tracking-tight">Identity Record</CardTitle>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
            Manage your personal data
          </p>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-primary/80">Account Email (Immutable)</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                value={initialData.email} 
                disabled 
                className="pl-10 h-14 rounded-xl bg-muted/50 border-subtle"
              />
            </div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">
              Contact administration to change your registered email address.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-primary/80">Full Name</label>
            <Input 
              value={formData.name}
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
              placeholder="Enter your full name"
              className="h-14 rounded-xl border-subtle focus-visible:ring-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-primary/80">Biography (Optional)</label>
            <Textarea 
              value={formData.bio}
              onChange={(e) => setFormData(p => ({ ...p, bio: e.target.value }))}
              placeholder="Tell us a little about yourself"
              className="min-h-[120px] rounded-xl border-subtle focus-visible:ring-primary/20 resize-none"
            />
          </div>

          <Button 
            type="submit" 
            disabled={isPending}
            className="w-full h-14 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
          >
            {isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Save className="w-5 h-5" />
                Commit Changes
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
