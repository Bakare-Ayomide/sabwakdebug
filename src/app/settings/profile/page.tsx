"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { useModal } from "@/hooks/use-modal";
import { updateProfile } from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, User as UserIcon } from "lucide-react";

export default function ProfileSettingsPage() {
  const { data: session, update } = useSession();
  const { showError } = useModal();

  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(session?.user?.name || "");
  // Assuming session.user will eventually expose country if added to NextAuth callbacks,
  // but for now we'll allow setting it and fetching it on reload.
  // NextAuth types might not have `country` out of the box unless extended.
  const [country, setCountry] = useState((session?.user as any)?.country || "US");

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile({ name, country });
      if (res.error) {
        showError("Update Failed", res.error);
      } else {
        toast.success("Profile updated successfully.");
        // We call update() to refresh the session if the session callback supports it
        await update({ name, country });
      }
    } catch (err) {
      showError("System Fault", "An unexpected error occurred while updating the profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl py-12 space-y-8">
      <div className="space-y-1">
        <h1 className="text-4xl font-black uppercase tracking-tight text-foreground">Profile Settings</h1>
        <p className="text-muted-foreground">Manage your personal information and preferences.</p>
      </div>

      <Card className="rounded-3xl border-subtle shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <UserIcon className="w-6 h-6 text-primary" />
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight">Personal Details</CardTitle>
              <CardDescription>Update your display name and location details.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Display Name</label>
              <Input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 rounded-xl border-subtle"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Country</label>
              <Select value={country} onValueChange={(val) => val && setCountry(val)}>
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">United States</SelectItem>
                  <SelectItem value="NG">Nigeria</SelectItem>
                  <SelectItem value="GB">United Kingdom</SelectItem>
                  <SelectItem value="CA">Canada</SelectItem>
                  <SelectItem value="OTHER">Other Countries</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Your country is used to determine local pricing and payment routing.
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl font-bold uppercase tracking-widest h-12 px-8"
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
