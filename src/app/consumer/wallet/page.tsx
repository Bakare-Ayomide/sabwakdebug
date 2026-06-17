import { getWallet } from "@/app/actions/wallet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Coins, Plus, History, ArrowUpRight, ArrowDownLeft, ShieldCheck } from "lucide-react";
import { PurchaseCoinsButton } from "./purchase-coins-button";

export const dynamic = "force-dynamic";

export default async function WalletPage() {
  const result = await getWallet();
  
  if (result.error || !result.wallet) {
    return <div className="p-8 text-center text-muted-foreground">Failed to load wallet.</div>;
  }

  const { wallet } = result;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-primary">Virtual Wallet</h1>
          <p className="text-muted-foreground font-medium mt-1">
            Manage your Sabiwaka Coins for seamless consultation bookings.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-2xl border border-primary/20">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="text-xs font-black uppercase tracking-widest text-primary">Secure Vault Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-subtle bg-primary shadow-2xl shadow-primary/20 text-primary-foreground overflow-hidden relative">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest opacity-80 flex items-center gap-2">
              <Coins className="w-4 h-4" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <p className="text-5xl font-black">{Number(wallet.coinBalance).toFixed(0)}</p>
              <span className="text-sm font-bold uppercase tracking-widest opacity-80">Coins</span>
            </div>
            <p className="text-xs font-medium mt-4 opacity-70">
              Equivalent to approx. ${Number(wallet.coinBalance).toFixed(2)} USD
            </p>
          </CardContent>
        </Card>

        <Card className="border-subtle shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Refill Assets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground font-medium">Purchase coins instantly via secure Stripe payment ($1 = 1 Coin).</p>
            <div className="grid grid-cols-2 gap-3">
              <PurchaseCoinsButton amount={10} label="$10 (10 Coins)" />
              <PurchaseCoinsButton amount={25} label="$25 (25 Coins)" />
              <PurchaseCoinsButton amount={50} label="$50 (50 Coins)" />
              <PurchaseCoinsButton amount={100} label="$100 (100 Coins)" />
            </div>

          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold uppercase tracking-widest text-primary/80 border-b border-subtle pb-2 flex items-center gap-2">
          <History className="w-5 h-5" />
          Transaction Log
        </h2>
        
        {wallet.transactions.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground italic bg-muted/20 rounded-3xl border border-dashed border-subtle">
            No transaction history yet.
          </div>
        ) : (
          <div className="space-y-3">
            {wallet.transactions.map((tx: any) => (
              <Card key={tx.id} className="border-subtle hover:bg-muted/30 transition-colors">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl ${tx.amount > 0 ? "bg-green-500/10 text-green-600" : "bg-primary/10 text-primary"}`}>
                      {tx.amount > 0 ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm uppercase tracking-tight">{tx.type.replace('_', ' ')}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">{format(new Date(tx.createdAt), "PPP p")}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-black ${tx.amount > 0 ? "text-green-600" : "text-primary"}`}>
                      {tx.amount > 0 ? "+" : ""}{Number(tx.amount).toFixed(0)}
                    </p>
                    <p className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">S-COINS</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
