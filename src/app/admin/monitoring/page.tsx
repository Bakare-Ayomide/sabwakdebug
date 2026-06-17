import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Activity, 
  Server, 
  Globe, 
  Zap, 
  RefreshCcw,
  ShieldCheck,
  Cloud,
  Database,
  TriangleAlert
} from "lucide-react";
import { getSystemMetrics } from "@/app/actions/monitoring";

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

export default async function MonitoringPage() {
  const metricsData = await getSystemMetrics();
  
  const metrics = [
    { label: "Deployment Status", value: metricsData.vercel ? "Production" : "Local", status: "Healthy" },
    { label: "Vercel Framework", value: metricsData.vercel?.framework || "Next.js", status: "Active" },
    { label: "Node Version", value: metricsData.vercel?.nodeVersion || process.version, status: "Active" },
    { label: "Database Health", value: metricsData.dbStatus, status: metricsData.dbStatus },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Monitoring</h1>
          <p className="text-muted-foreground">Infrastructure health and real-time performance analytics.</p>
        </div>
        <Button className="gap-2">
          <RefreshCcw className="w-4 h-4" />
          Refresh Metrics
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, i) => (
          <Card key={i} className="border-none shadow-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs uppercase tracking-widest font-bold">{metric.label}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-xl font-bold font-sans">{metric.value}</div>
              <Badge 
                variant="outline" 
                className={
                  metric.status === "Healthy" 
                    ? "bg-green-500/10 text-green-600 border-green-500/20" 
                    : "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
                }
              >
                {metric.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-md overflow-hidden">
          <CardHeader className="bg-slate-950 text-white pb-12">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                    <Cloud className="w-6 h-6 text-blue-400" />
                    Cloudinary Usage
                </CardTitle>
                <CardDescription className="text-slate-400">Media storage and bandwidth metrics.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="-mt-6">
            <div className="p-8 rounded-2xl bg-white dark:bg-zinc-900 border shadow-lg flex flex-col justify-center gap-8 min-h-[250px]">
              {metricsData.cloudinary ? (
                  <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                          <p className="text-xs uppercase font-bold tracking-widest text-muted-foreground">Storage Used</p>
                          <div className="flex items-end gap-2">
                              <span className="text-4xl font-bold font-sans">
                                  {formatBytes(metricsData.cloudinary.storage_usage)}
                              </span>
                              <span className="text-sm pb-1 text-muted-foreground">
                                  / {formatBytes(metricsData.cloudinary.storage_limit)}
                              </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2 mt-4">
                              <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(metricsData.cloudinary.storage_usage / metricsData.cloudinary.storage_limit) * 100}%` }}></div>
                          </div>
                      </div>
                      <div className="space-y-2">
                          <p className="text-xs uppercase font-bold tracking-widest text-muted-foreground">Bandwidth Used</p>
                          <div className="flex items-end gap-2">
                              <span className="text-4xl font-bold font-sans">
                                  {formatBytes(metricsData.cloudinary.bandwidth_usage)}
                              </span>
                              <span className="text-sm pb-1 text-muted-foreground">
                                  / {formatBytes(metricsData.cloudinary.bandwidth_limit)}
                              </span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2 mt-4">
                              <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(metricsData.cloudinary.bandwidth_usage / metricsData.cloudinary.bandwidth_limit) * 100}%` }}></div>
                          </div>
                      </div>
                  </div>
              ) : (
                  <div className="text-center space-y-4">
                      <TriangleAlert className="w-12 h-12 text-yellow-500 mx-auto opacity-50" />
                      <p className="text-muted-foreground font-serif text-sm">Cloudinary API keys not configured or fetch failed.</p>
                  </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" />
              Security Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                "Failed login attempt: admin@sabi... (IP: 192.168.x.x)",
                "2FA Verified successfully for User ID: #992",
                "New Vendor Approved: BioHealth Labs",
                "Middleware blocked CSRF attempt on /api/checkout",
              ].map((log, i) => (
                <div key={i} className="text-xs font-mono p-3 rounded-lg bg-muted/50 border border-transparent hover:border-muted transition-colors">
                  <span className="text-muted-foreground">[{new Date().toLocaleTimeString()}]</span> {log}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
