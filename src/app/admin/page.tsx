import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Store
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getDashboardStats } from "@/app/actions/admin";
import { getAdminAnalytics } from "@/app/actions/analytics";
import { formatDistanceToNow } from "date-fns";
import { Fingerprint, Zap, MousePointer2 } from "lucide-react";

export default async function AdminDashboardPage() {
  const data = await getDashboardStats();
  const posthog = await getAdminAnalytics();


  const stats = [
    {
      title: "Total Revenue",
      value: `$${data.revenue.value.toLocaleString()}`,
      icon: CreditCard,
      change: `${data.revenue.growth >= 0 ? "+" : ""}${data.revenue.growth.toFixed(1)}%`,
      trend: data.revenue.growth >= 0 ? "up" : "down",
    },
    {
      title: "Total Orders",
      value: data.orders.value.toLocaleString(),
      icon: ShoppingBag,
      change: `${data.orders.growth >= 0 ? "+" : ""}${data.orders.growth.toFixed(1)}%`,
      trend: data.orders.growth >= 0 ? "up" : "down",
    },
    {
      title: "Active Users",
      value: data.users.value.toLocaleString(),
      icon: Users,
      change: `${data.users.growth >= 0 ? "+" : ""}${data.users.growth.toFixed(1)}%`,
      trend: data.users.growth >= 0 ? "up" : "down",
    },
    {
      title: "Listed Products",
      value: data.products.value.toLocaleString(),
      icon: TrendingUp,
      change: `${data.products.growth >= 0 ? "+" : ""}${data.products.growth.toFixed(1)}%`,
      trend: data.products.growth >= 0 ? "up" : "down",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Dashboard Overview</h1>
          <p className="text-muted-foreground font-medium">Real-time performance metrics for SabiWaka.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-md overflow-hidden group hover:shadow-xl transition-all duration-300 rounded-3xl bg-card/50 backdrop-blur-sm border border-white/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">{stat.title}</CardTitle>
              <div className="p-2 bg-primary/10 rounded-xl group-hover:scale-110 transition-transform group-hover:bg-primary/20">
                <stat.icon className="w-4 h-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">{stat.value}</div>
              <div className="flex items-center gap-1 mt-1">
                {stat.trend === "up" ? (
                  <ArrowUpRight className="w-3 h-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-red-500" />
                )}
                <span className={cn("text-xs font-bold", stat.trend === "up" ? "text-green-500" : "text-red-500")}>
                  {stat.change}
                </span>
                <span className="text-[10px] text-muted-foreground ml-1 uppercase font-bold tracking-tighter">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              PostHog Engagement
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {!posthog ? (
              <div className="py-10 text-center space-y-2">
                 <Fingerprint className="w-8 h-8 text-muted-foreground mx-auto opacity-20" />
                 <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">PostHog Keys Missing</p>
                 <p className="text-[10px] text-muted-foreground">Configure PH_API_KEY in .env to see real-time engagement data.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {posthog.topEvents.map((event, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold flex items-center gap-2">
                         <MousePointer2 className="w-3 h-3 text-primary" />
                         {event.name}
                      </span>
                      <span className="text-xs font-black">{event.count}</span>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                       <div 
                        className="h-full bg-primary" 
                        style={{ width: `${(event.count / posthog.topEvents[0].count) * 100}%` }} 
                       />
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t border-subtle">
                   <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">User Stickiness</span>
                      <span className="text-sm font-black text-green-600">{posthog.stickiness}%</span>
                   </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            <div className="space-y-6">
              {data.recentOrders.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-foreground italic">No recent transactions found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {data.recentOrders.map((order, i) => (
                    <div key={order.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all hover:scale-[1.02] group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                          {order.user?.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-bold truncate max-w-[150px]">{order.user?.name || order.user?.email || "Guest"}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">
                            {formatDistanceToNow(new Date(order.createdAt))} ago
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black">${Number(order.totalAmount).toLocaleString()}</p>
                        <Badge variant={order.paymentStatus === "PAID" ? "default" : "secondary"} className="text-[8px] font-black uppercase tracking-widest px-2 h-5">
                          {order.paymentStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="bg-primary/5">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
              <Store className="w-4 h-4 text-primary" />
              Power Vendors
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
             <div className="space-y-6">
              {data.topVendors.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-muted-foreground italic">No vendors active yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {data.topVendors.map((vendor, i) => (
                    <div key={vendor.id} className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all hover:scale-[1.02]">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-black text-xs">
                          {vendor.storeName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black">{vendor.storeName}</p>
                          <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">{vendor.status} PARTNER</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black">{vendor._count.products} Products</p>
                        <p className="text-[10px] text-green-600 font-black uppercase">Active Catalog</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Helper for class merging
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
