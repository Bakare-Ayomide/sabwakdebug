"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Save, User, ShieldCheck } from "lucide-react";
import { updateConsultantProfile } from "@/app/actions/consultations";
import { toast } from "sonner";
import { ImageUpload } from "@/components/common/image-upload";
import { Switch } from "@/components/ui/switch";

export function ConsultantProfileForm({ profile }: { profile: any }) {
  const [loading, setLoading] = useState(false);
  const [avatarId, setAvatarId] = useState(profile.avatarCloudinaryId || "");
  const [contactVisible, setContactVisible] = useState(profile.contactVisible || false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      jobTitle: formData.get("jobTitle") as string,
      department: formData.get("department") as string,
      phoneNumber: formData.get("phoneNumber") as string,
      avatarCloudinaryId: avatarId,
      contactVisible: contactVisible,
      consultationFee: Number(formData.get("consultationFee")),
    };


    const res = await updateConsultantProfile(data);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Profile updated successfully!");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card className="border-subtle overflow-hidden">
        <CardContent className="p-8 space-y-8">
          <div className="flex flex-col items-center justify-center">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">Professional Headshot</Label>
            <ImageUpload
              value={avatarId}
              onChange={setAvatarId}
              onRemove={() => setAvatarId("")}
            />
            <p className="text-[10px] text-muted-foreground mt-2 italic">This image will be visible to patients in the directory.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Display Name</Label>
              <Input id="name" name="name" defaultValue={profile.user.name || ""} className="rounded-xl h-12" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Phone Number</Label>
              <Input id="phoneNumber" name="phoneNumber" defaultValue={profile.phoneNumber || ""} className="rounded-xl h-12" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="jobTitle" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Professional Title</Label>
              <Input id="jobTitle" name="jobTitle" defaultValue={profile.jobTitle || ""} className="rounded-xl h-12" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="consultationFee" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Session Fee (S-Coins)</Label>
              <Input id="consultationFee" name="consultationFee" type="number" defaultValue={profile.consultationFee ? Number(profile.consultationFee) : 500} className="rounded-xl h-12" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="department" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Specialist Department</Label>
            <Input id="department" name="department" defaultValue={profile.department || ""} className="rounded-xl h-12" />
          </div>


          <div className="flex items-center justify-between p-4 bg-muted/20 rounded-2xl border border-subtle">
            <div className="space-y-0.5">
              <Label className="text-sm font-bold uppercase tracking-tight">Public Directory Listing</Label>
              <p className="text-xs text-muted-foreground">Make your profile visible to all Sabiwaka users for bookings.</p>
            </div>
            <Switch
              checked={contactVisible}
              onCheckedChange={setContactVisible}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={loading}
          className="rounded-xl h-14 px-8 font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/20"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
            <>
              <Save className="w-5 h-5" />
              Save Credentials
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
