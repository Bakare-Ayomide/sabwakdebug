import { getTicket } from "@/app/actions/tickets";
import { TicketThread } from "@/components/tickets/ticket-thread";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, User, Clock, ShieldAlert, Paperclip, MessageSquare } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function TicketDetailPage({ params }: { params: { id: string } }) {
  const result = await getTicket(params.id);
  const session = await getServerSession(authOptions);

  if (!session) return null;

  if ("error" in result) {
    return <div className="p-8 text-center text-muted-foreground">{result.error}</div>;
  }

  const { ticket } = result;

  return (
    <div className="container px-4 py-12 max-w-4xl mx-auto space-y-12">
      <Link href="/tickets" className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant={ticket.status === 'OPEN' ? 'default' : 'secondary'} className="rounded-full px-4 text-xs font-black uppercase tracking-widest">
                {ticket.status}
              </Badge>
              <span className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-50">
                Ticket ID: #{ticket.id.slice(-8).toUpperCase()}
              </span>
            </div>
            <h1 className="text-4xl font-black uppercase tracking-tight text-primary leading-tight">
              {ticket.title}
            </h1>
          </div>
          {ticket.adminNotify && (
            <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-2xl border border-primary/20 shrink-0">
               <ShieldAlert className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-widest">Admin Watch Active</span>
            </div>
          )}
        </div>

        <Card className="border-subtle bg-background/50 shadow-sm rounded-3xl overflow-hidden">
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Raised by</p>
                 <div className="flex items-center gap-2">
                   <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                     <User className="w-3 h-3 text-primary" />
                   </div>
                   <p className="font-bold text-sm">{ticket.creator.name}</p>
                 </div>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Assigned Engineer</p>
                 <div className="flex items-center gap-2">
                   <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                     <ShieldAlert className="w-3 h-3 text-primary" />
                   </div>
                   <p className="font-bold text-sm">{ticket.assigned?.name || 'Unassigned'}</p>
                 </div>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Creation Date</p>
                 <div className="flex items-center gap-2">
                   <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                     <Clock className="w-3 h-3 text-primary" />
                   </div>
                   <p className="font-bold text-sm">Oct 24, 2023</p>
                 </div>
               </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-subtle">
               <p className="text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
                 {ticket.description}
               </p>

               {ticket.assets.length > 0 && (
                 <div className="space-y-3 pt-4">
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                     <Paperclip className="w-3 h-3" /> Initial Diagnostic Assets
                   </p>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     {ticket.assets.map((asset: any) => (
                        <div key={asset.id} className="relative aspect-video rounded-2xl overflow-hidden border border-subtle group">
                           <Image 
                              src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${asset.cloudinaryId}`}
                              alt="Asset"
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                           />
                        </div>
                     ))}
                   </div>
                 </div>
               )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-black uppercase tracking-widest text-primary flex items-center gap-2">
           <MessageSquare className="w-5 h-5" />
           Resolution Thread
        </h2>
        <TicketThread ticket={ticket} currentUser={session.user} />
      </div>
    </div>
  );
}
