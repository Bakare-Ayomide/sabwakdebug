import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

import { Activity, Server, AlertTriangle, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { getEngineerAnalytics } from "@/app/actions/analytics";
import { Zap, Activity as PHActivity } from "lucide-react";
import { triggerDbPulse } from "@/app/actions/pulse";


export default async function EngineerDashboard() {
  const [latestHeartbeat, totalAnalytics, activeTickets] = await Promise.all([
    prisma.siteHeartbeat.findFirst({ orderBy: { checkedAt: "desc" } }),
    prisma.analyticsEvent.count(),
    prisma.supportTicket.count({ where: { status: "OPEN" } })
  ]);

  const posthog = await getEngineerAnalytics();

  const isDbOk = latestHeartbeat ? latestHeartbeat.dbOk : true; // If we're here, prisma.siteHeartbeat.findFirst() worked!
  const dbStatus = latestHeartbeat ? (latestHeartbeat.dbOk ? "STABLE" : "DOWN") : "INITIALIZING";


  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Infrastructure Portal</h1>
          <p className="text-muted-foreground font-medium">Core system integrity, telemetry, and technical support management.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        <Link href="/engineer/heartbeats" className="block group h-full">
          <Card className="h-full border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10 group-hover:border-primary/50 transition-all flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Database Pulse</CardTitle>
              <div className={`p-2 rounded-xl ${isDbOk ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                {isDbOk ? <ShieldCheck className="w-4 h-4 text-green-500" /> : <AlertTriangle className="w-4 h-4 text-red-500" />}
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <div>
                <div className={`text-3xl font-black ${isDbOk ? 'text-green-500' : 'text-red-500'}`}>
                  {dbStatus}
                </div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1 group-hover:text-primary transition-colors">
                  {latestHeartbeat ? `Sync ${formatDistanceToNow(latestHeartbeat.checkedAt)} ago` : "No pulse recorded"}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/engineer/analytics" className="block group h-full">
          <Card className="h-full border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10 group-hover:border-blue-500/50 transition-all flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Live Telemetry</CardTitle>
              <div className="p-2 bg-blue-500/10 rounded-xl">
                <PHActivity className="w-4 h-4 text-blue-500" />
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <div>
                <div className="text-3xl font-black">
                  {posthog ? posthog.eventVolume.toLocaleString() : totalAnalytics.toLocaleString()}
                </div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1 group-hover:text-blue-500 transition-colors">
                  {posthog ? "Total 30d PH Volume" : "Local Analytics Event count"}
                </p>
              </div>
              {posthog && (
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0 border-blue-500/20 text-blue-500">
                    p95: {posthog.p95Latency}ms
                  </Badge>
                  <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0 border-green-500/20 text-green-500">
                    Err: {posthog.errorRate}%
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </Link>


        <Link href="/tickets" className="block group h-full">
          <Card className="h-full border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10 group-hover:border-purple-500/50 transition-all flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Open Tickets</CardTitle>
              <div className="p-2 bg-purple-500/10 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-purple-500" />
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <div className="text-3xl font-black">{activeTickets}</div>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1 group-hover:text-purple-500 transition-colors">Pending system reports</p>
            </CardContent>
          </Card>
        </Link>

        <Card className="h-full border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Instance Region</CardTitle>
            <div className="p-2 bg-orange-500/10 rounded-xl">
              <Server className="w-4 h-4 text-orange-500" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between">
            <div className="text-3xl font-black">{process.env.VERCEL_REGION || "Localhost"}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">SabiWaka-Node-01</p>
          </CardContent>
        </Card>
      </div>



      <div className="flex gap-4">
        <form action={async () => {
          "use server";
          await triggerDbPulse();
        }}>

          <Button type="submit" className="h-12 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 px-8">
            Trigger DB Pulse
          </Button>
        </form>
      </div>

    </div>
  );
}

