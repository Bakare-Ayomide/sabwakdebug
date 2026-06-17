import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ArrowLeft, Server, Fingerprint, MapPin, MousePointer2 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const events = await prisma.analyticsEvent.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true, role: true } },
      product: { select: { name: true } },
      post: { select: { title: true } }
    },
    take: 100
  });

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8">
      <Link href="/engineer" className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Return to Infrastructure
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Traffic Analytics</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Real-time feed of user interactions, product views, and system events.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-500/5 px-4 py-2 rounded-2xl border border-blue-500/10">
          <Server className="w-4 h-4 text-blue-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Node Cluster: Edge-Global</span>
        </div>
      </div>

      <div className="bg-background rounded-3xl border border-subtle overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-subtle">
          {events.length === 0 ? (
            <div className="py-20 text-center italic text-muted-foreground font-medium">
              No telemetry packets detected in current buffer.
            </div>
          ) : (
            events.map((event) => (
              <div key={event.id} className="p-6 hover:bg-muted/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                    <MousePointer2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <Badge variant="outline" className="text-[9px] font-black uppercase tracking-tighter rounded-md py-0 px-1.5 border-primary/20 text-primary">
                          {event.eventType}
                       </Badge>
                       <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                          {format(event.createdAt, "HH:mm:ss:SSS")}
                       </span>
                    </div>
                    <p className="text-sm font-bold">
                       {event.user?.name || "Guest User"} 
                       <span className="text-muted-foreground font-medium"> interacted with </span>
                       <span className="text-primary italic">
                          {event.product?.name || event.post?.title || "System Resource"}
                       </span>
                    </p>
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground font-medium uppercase">
                       <span className="flex items-center gap-1"><Fingerprint className="w-3 h-3" /> SID: {event.sessionId?.slice(-8) || "ANON"}</span>
                       <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> ROLE: {event.user?.role || "GUEST"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Recorded</p>
                   <p className="text-xs font-bold whitespace-nowrap">{format(event.createdAt, "MMM d, yyyy")}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
