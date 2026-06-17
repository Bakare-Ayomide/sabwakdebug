"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateConsultationStatus } from "@/app/actions/consultations";
import { Loader2, Video, CheckCircle, XCircle, Calendar, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";

interface ManageConsultationModalProps {
  consultation: any;
}

export function ManageConsultationModal({ consultation }: ManageConsultationModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(consultation.status);
  const [meetingLink, setMeetingLink] = useState(consultation.meetingLink || "");

  async function handleUpdate() {
    setLoading(true);
    const res = await updateConsultationStatus(consultation.id, status, meetingLink);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Consultation updated successfully.");
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button variant="outline" className="w-full rounded-xl font-bold uppercase tracking-widest text-xs gap-2 py-6">
          Update Session
        </Button>
      } />
      <DialogContent className="sm:max-w-md rounded-3xl p-6">

        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-primary">
            Session Controls
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <CheckCircle className="w-3 h-3" />
              Operational Status
            </Label>
            <Select value={status} onValueChange={(val: any) => setStatus(val)}>
              <SelectTrigger className="rounded-xl h-12 bg-muted/50 border-subtle">
                <SelectValue placeholder="Set status" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-subtle shadow-2xl">
                <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                <SelectItem value="RESCHEDULED">Rescheduled</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Video className="w-3 h-3" />
              Meeting Connection Link
            </Label>
            <div className="relative">
              <Input
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="Google Meet, Zoom, or WhatsApp link"
                className="rounded-xl h-12 pl-10 bg-muted/50 border-subtle"
              />
              <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
            <p className="text-[10px] text-muted-foreground italic px-1">
              Add the link here so both you and the patient can access it.
            </p>
          </div>

          <div className="pt-4 flex gap-3">
            <Button variant="outline" className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs" onClick={() => setOpen(false)}>
              Discard
            </Button>
            <Button disabled={loading} className="flex-1 rounded-xl h-12 font-bold uppercase tracking-widest text-xs" onClick={handleUpdate}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Commit Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
