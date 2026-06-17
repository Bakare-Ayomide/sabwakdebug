import { getTickets } from "@/app/actions/tickets";
import { CreateTicketModal } from "@/components/tickets/create-ticket-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ShieldAlert, Clock, User, ChevronRight, MessageSquare, HardDrive } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function TicketsPage() {
  const result = await getTickets();
  const session = await getServerSession(authOptions);
  
  const tickets = "error" in result ? [] : result as any[];
  const error = "error" in result ? result.error : null;


  return (

    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">System Support</h1>
          <p className="text-muted-foreground font-medium">Internal technical assistance and system-wide bug tracking.</p>
        </div>
        <CreateTicketModal />
      </div>


      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-600 text-sm font-bold flex items-center gap-2">
           <ShieldAlert className="w-4 h-4" />
           {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">

        {tickets.length === 0 ? (
          <div className="py-20 text-center bg-background rounded-3xl border border-dashed border-subtle">
            <HardDrive className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground italic font-medium">No active support tickets found.</p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <Link key={ticket.id} href={`/tickets/${ticket.id}`}>
              <Card className="border-subtle hover:border-primary/50 hover:shadow-xl transition-all group overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex items-stretch">
                    <div className={`w-2 ${ticket.status === 'OPEN' ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                    <div className="flex-1 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={ticket.status === 'OPEN' ? 'default' : 'secondary'} className="rounded-full px-3 text-[10px] font-black uppercase tracking-widest">
                            {ticket.status}
                          </Badge>
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                            #{ticket.id.slice(-6).toUpperCase()}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold uppercase tracking-tight group-hover:text-primary transition-colors">
                          {ticket.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                            <User className="w-3.5 h-3.5" />
                            <span>Raised by <b className="text-foreground">{ticket.creator.name}</b></span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{format(new Date(ticket.createdAt), "MMM d, h:mm a")}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>Assigned to <b className="text-primary italic">{ticket.assigned?.name || 'Unassigned'}</b></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right hidden md:block">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Last Activity</p>
                          <p className="text-xs font-bold">{format(new Date(ticket.updatedAt), "PPP")}</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
