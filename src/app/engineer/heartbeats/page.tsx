import { prisma } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ArrowLeft, Activity, ShieldCheck, AlertTriangle, Clock } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HeartbeatsPage() {
  const heartbeats = await prisma.siteHeartbeat.findMany({
    orderBy: { checkedAt: "desc" },
    take: 50
  });

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8">
      <Link href="/engineer" className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Return to Infrastructure
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Database Heartbeats</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Historical connectivity logs and latency benchmarks for the production cluster.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary/5 px-4 py-2 rounded-2xl border border-primary/10">
          <Activity className="w-4 h-4 text-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-primary">Live Pulse Monitor</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {heartbeats.length === 0 ? (
          <div className="py-20 text-center bg-muted/10 rounded-3xl border border-dashed border-subtle">
            <p className="text-muted-foreground italic">No pulse records detected in the last 24 cycles.</p>
          </div>
        ) : (
          heartbeats.map((hb) => (
            <Card key={hb.id} className="border-subtle hover:bg-muted/30 transition-colors group overflow-hidden">
              <CardContent className="p-0">
                 <div className="flex items-center">
                    <div className={`w-1.5 h-16 ${hb.dbOk ? 'bg-green-500' : 'bg-red-500'}`} />
                    <div className="flex-1 px-6 py-4 flex items-center justify-between">
                       <div className="flex items-center gap-6">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${hb.dbOk ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                             {hb.dbOk ? <ShieldCheck className="w-5 h-5 text-green-600" /> : <AlertTriangle className="w-5 h-5 text-red-600" />}
                          </div>
                          <div>
                             <p className="text-sm font-black uppercase tracking-tight">
                                {hb.dbOk ? "Successful Pulse" : "Connectivity Failure"}
                             </p>
                             <div className="flex items-center gap-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {format(hb.checkedAt, "PPP p")}</span>
                                <span className="opacity-50">•</span>
                                <span>{hb.notes}</span>
                             </div>
                          </div>
                       </div>

                       <Badge variant={hb.dbOk ? "default" : "destructive"} className="rounded-full px-4 text-[10px] font-black tracking-widest uppercase">
                          {hb.dbOk ? "HEALTHY" : "CRITICAL"}
                       </Badge>
                    </div>
                 </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
