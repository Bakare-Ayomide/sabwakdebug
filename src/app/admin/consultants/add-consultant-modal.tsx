"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createConsultant } from "@/app/actions/consultants";
import { Loader2, Plus, Copy, CheckCircle2, User } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/common/image-upload";

export function AddConsultantModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [magicLink, setMagicLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [avatarId, setAvatarId] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get("email") as string,
      name: formData.get("name") as string,
      jobTitle: formData.get("jobTitle") as string,
      department: formData.get("department") as string,
      phoneNumber: formData.get("phoneNumber") as string,
      avatarCloudinaryId: avatarId,
      consultationFee: Number(formData.get("consultationFee")),
    };



    const res = await createConsultant(data);

    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else if (res.success) {
      toast.success(res.message);
      if (res.magicLink) {
        setMagicLink(res.magicLink);
      } else {
        setOpen(false);
      }
    }
  }

  const copyToClipboard = async () => {
    if (magicLink) {
      await navigator.clipboard.writeText(magicLink);
      setCopied(true);
      toast.success("Magic link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setMagicLink(null);
      setCopied(false);
    }
    setOpen(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogTrigger render={
        <Button className="rounded-xl font-bold uppercase tracking-widest gap-2">
          <Plus className="w-4 h-4" />
          Onboard Consultant
        </Button>
      } />

      <DialogContent className="sm:max-w-md rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-primary">
            {magicLink ? "Setup Required" : "New Consultant"}
          </DialogTitle>
        </DialogHeader>

        {magicLink ? (
          <div className="space-y-6 py-4">
            <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/20 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
              <p className="font-bold text-green-700 dark:text-green-400">Profile Created Successfully</p>
              <p className="text-sm text-green-600/80">The consultant must use the secure link below to set their password and log in.</p>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Magic Setup Link</Label>
              <div className="flex items-center gap-2">
                <Input 
                  readOnly 
                  value={magicLink} 
                  className="bg-muted font-mono text-xs"
                />
                <Button 
                  type="button" 
                  size="icon" 
                  variant={copied ? "default" : "secondary"}
                  onClick={copyToClipboard}
                  className="shrink-0"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <Button className="w-full rounded-xl" onClick={() => handleClose(false)}>
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4 mt-4">
            <div className="flex flex-col items-center justify-center mb-6">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Professional Headshot</Label>
              <ImageUpload
                value={avatarId}
                onChange={setAvatarId}
                onRemove={() => setAvatarId("")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Email Address *</Label>
              <Input id="email" name="email" type="email" placeholder="doctor@example.com" required className="rounded-xl" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Full Name *</Label>
                <Input id="name" name="name" placeholder="Dr. Jane Doe" required className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Phone Number</Label>
                <Input id="phoneNumber" name="phoneNumber" placeholder="+1..." className="rounded-xl" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="jobTitle" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Job Title *</Label>
                <Input id="jobTitle" name="jobTitle" placeholder="Senior Physician" required className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="consultationFee" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Session Fee (S-Coins) *</Label>
                <Input id="consultationFee" name="consultationFee" type="number" defaultValue="500" required className="rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="department" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Department</Label>
              <Input id="department" name="department" placeholder="Oncology" className="rounded-xl" />
            </div>


            <Button type="submit" disabled={loading} className="w-full rounded-xl font-bold uppercase tracking-widest mt-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Setup Link"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
