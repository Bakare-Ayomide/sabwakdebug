"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createTicket, getEngineers } from "@/app/actions/tickets";
import { Loader2, Plus, Users, Paperclip, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { ImageUpload } from "@/components/common/image-upload";
import { Switch } from "@/components/ui/switch";

export function CreateTicketModal() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [engineers, setEngineers] = useState<any[]>([]);
  const [assetIds, setAssetIds] = useState<string[]>([]);
  const [adminNotify, setAdminNotify] = useState(false);

  useEffect(() => {
    if (open) {
      getEngineers().then(setEngineers);
    }
  }, [open]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      assignedId: formData.get("assignedId") as string,
      assetCloudinaryIds: assetIds,
      adminNotify: adminNotify,
    };

    if (!data.assignedId) {
      toast.error("Please select an engineer to reference.");
      setLoading(false);
      return;
    }

    const res = await createTicket(data);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Support ticket raised successfully!");
      setOpen(false);
      setAssetIds([]);
      setAdminNotify(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button className="rounded-xl font-bold uppercase tracking-widest gap-2 h-12 px-6 shadow-lg shadow-primary/20">
          <Plus className="w-5 h-5" />
          Raise Support Ticket
        </Button>
      } />

      <DialogContent className="sm:max-w-lg rounded-3xl p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-primary flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-primary" />
            System Support Request
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Subject / Issue Title *</Label>
            <Input id="title" name="title" placeholder="e.g., Dashboard rendering error in production" required className="rounded-xl" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assignedId" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Reference Engineer *</Label>
            <select 
              id="assignedId" 
              name="assignedId" 
              required 
              className="flex h-12 w-full items-center justify-between rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
            >
              <option value="">Select an engineer...</option>
              {engineers.map(eng => (
                <option key={eng.id} value={eng.id}>{eng.name} ({eng.email})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Detailed Description *</Label>
            <Textarea 
              id="description" 
              name="description" 
              placeholder="Explain the technical issue in detail..." 
              required 
              className="rounded-xl min-h-[120px]" 
            />
          </div>

          <div className="space-y-3">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Attach Proof / Assets</Label>
            <div className="grid grid-cols-4 gap-2">
              {assetIds.map((id, index) => (
                <div key={id} className="relative aspect-square rounded-xl overflow-hidden border border-subtle">
                  <ImageUpload 
                    value={id} 
                    onChange={() => {}} 
                    onRemove={() => setAssetIds(prev => prev.filter(a => a !== id))} 
                  />
                </div>
              ))}
              {assetIds.length < 4 && (
                <div className="aspect-square">
                  <ImageUpload 
                    value="" 
                    onChange={(id) => setAssetIds(prev => [...prev, id])} 
                    onRemove={() => {}} 
                  />
                </div>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground italic">Upload screenshots or screen recordings of the issue.</p>
          </div>

          <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
            <div className="space-y-0.5">
              <Label className="text-xs font-bold uppercase tracking-tight">Admin Watch</Label>
              <p className="text-[10px] text-muted-foreground">Notify administrators of all updates on this ticket.</p>
            </div>
            <Switch
              checked={adminNotify}
              onCheckedChange={setAdminNotify}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full h-14 rounded-xl font-bold uppercase tracking-widest text-lg">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initiate Support Protocol"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
