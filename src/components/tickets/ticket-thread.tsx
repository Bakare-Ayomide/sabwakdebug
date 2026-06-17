"use client";

import { useState } from "react";
import { addTicketMessage, closeTicket } from "@/app/actions/tickets";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Send, Paperclip, CheckCircle2, User, Clock, FileText } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ImageUpload } from "@/components/common/image-upload";
import Image from "next/image";

export function TicketThread({ ticket, currentUser }: { ticket: any, currentUser: any }) {
  const [loading, setLoading] = useState(false);
  const [closing, setClosing] = useState(false);
  const [content, setContent] = useState("");
  const [assetIds, setAssetIds] = useState<string[]>([]);

  async function onSendMessage() {
    if (!content.trim() && assetIds.length === 0) return;
    setLoading(true);

    const res = await addTicketMessage({
      ticketId: ticket.id,
      content,
      assetCloudinaryIds: assetIds
    });

    setLoading(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      setContent("");
      setAssetIds([]);
      toast.success("Update sent.");
    }
  }

  async function handleClose() {
    setClosing(true);
    const res = await closeTicket(ticket.id);
    setClosing(false);
    if (res.error) toast.error(res.error);
    else toast.success("Ticket closed.");
  }

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        {ticket.messages.map((msg: any) => (
          <div key={msg.id} className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] space-y-2 ${msg.senderId === currentUser.id ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 px-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{msg.sender.name}</span>
                <span className="text-[10px] text-muted-foreground opacity-50">• {format(new Date(msg.createdAt), "MMM d, h:mm a")}</span>
              </div>
              <Card className={`rounded-3xl border-none shadow-sm overflow-hidden ${msg.senderId === currentUser.id ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>
                <CardContent className="p-4 space-y-4">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  
                  {msg.assets.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {msg.assets.map((asset: any) => (
                        <div key={asset.id} className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group">
                           <Image 
                              src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${asset.cloudinaryId}`}
                              alt="Asset"
                              fill
                              className="object-cover cursor-zoom-in hover:scale-105 transition-all"
                           />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ))}
      </div>

      {ticket.status === 'OPEN' ? (
        <Card className="border-subtle shadow-xl rounded-3xl overflow-hidden bg-background/50 backdrop-blur-xl">
          <CardContent className="p-6 space-y-6">
            <Textarea 
              placeholder="Post a technical update or request more information..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[120px] rounded-2xl bg-muted/20 border-none focus-visible:ring-primary h-20"
            />

            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-5 gap-2">
                {assetIds.map((id) => (
                   <div key={id} className="relative aspect-square rounded-xl overflow-hidden border border-subtle">
                      <ImageUpload value={id} onChange={() => {}} onRemove={() => setAssetIds(prev => prev.filter(a => a !== id))} />
                   </div>
                ))}
                {assetIds.length < 5 && (
                  <div className="aspect-square">
                    <ImageUpload value="" onChange={(id) => setAssetIds(prev => [...prev, id])} onRemove={() => {}} />
                  </div>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground italic flex items-center gap-1">
                <Paperclip className="w-3 h-3" /> Attach more logs, screenshots or diagnostic assets.
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-subtle">
              <Button 
                variant="outline" 
                className="rounded-xl font-bold uppercase tracking-widest text-xs gap-2 text-destructive border-destructive/20 hover:bg-destructive/10"
                onClick={handleClose}
                disabled={closing}
              >
                {closing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Close Ticket
              </Button>

              <Button 
                onClick={onSendMessage} 
                disabled={loading || (!content.trim() && assetIds.length === 0)}
                className="rounded-xl font-bold uppercase tracking-widest gap-2 px-8 h-12 shadow-lg shadow-primary/20"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Update Thread
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="p-8 text-center bg-muted/20 rounded-3xl border border-dashed border-subtle">
          <p className="text-muted-foreground font-bold uppercase tracking-widest text-sm">This ticket is closed and archived.</p>
        </div>
      )}
    </div>
  );
}
