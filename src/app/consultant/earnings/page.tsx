import { getConsultantEarnings } from "@/app/actions/consultations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Wallet, TrendingUp, History, CreditCard, Coins } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EarningsPage() {
  const result = await getConsultantEarnings();
  
  if (result.error) {
    return <div className="p-8 text-center text-muted-foreground">{result.error}</div>;
  }

  const totalEarnings = result.totalEarnings ?? 0;
  const completedCount = result.completedCount ?? 0;
  const history = result.history ?? [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Financial Analytics</h1>
        <p className="text-muted-foreground font-medium mt-1">
          Track your revenue streams and consultation performance metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-subtle bg-primary/5 shadow-xl shadow-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary/60 flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Lifetime Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black text-primary">${totalEarnings.toFixed(2)}</p>
            <p className="text-xs font-medium text-muted-foreground mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-500" />
              All-time gross earnings
            </p>
          </CardContent>
        </Card>

        <Card className="border-subtle shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <History className="w-4 h-4" />
              Completed Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{completedCount}</p>
            <p className="text-xs font-medium text-muted-foreground mt-2">
              Total successful consultations
            </p>
          </CardContent>
        </Card>

        <Card className="border-subtle shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Average Per Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">
              ${completedCount > 0 ? (totalEarnings / completedCount).toFixed(2) : "0.00"}
            </p>
            <p className="text-xs font-medium text-muted-foreground mt-2">
              Revenue efficiency metric
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase tracking-widest text-primary/80 border-b border-subtle pb-2">Revenue History</h2>
        <Card className="border-subtle">
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 border-b border-subtle">
                <tr>
                  <th className="px-6 py-4 font-black uppercase tracking-widest text-[10px]">Session ID</th>
                  <th className="px-6 py-4 font-black uppercase tracking-widest text-[10px]">Date</th>
                  <th className="px-6 py-4 font-black uppercase tracking-widest text-[10px]">Method</th>
                  <th className="px-6 py-4 font-black uppercase tracking-widest text-[10px] text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {history?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground italic">
                      No earnings history available yet.
                    </td>
                  </tr>
                ) : (
                  history?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-muted-foreground">#{item.id.slice(-8).toUpperCase()}</td>
                      <td className="px-6 py-4 font-medium">{format(new Date(item.scheduledAt), "PPP")}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {item.paymentMethod === "COINS" ? (
                            <Coins className="w-3 h-3 text-amber-500" />
                          ) : (
                            <CreditCard className="w-3 h-3 text-blue-500" />
                          )}
                          <span className="font-bold text-[10px] uppercase tracking-tighter">{item.paymentMethod}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-black text-primary">${Number(item.pricePaid).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
