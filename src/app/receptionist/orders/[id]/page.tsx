import { getOrderById } from "@/app/actions/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  CheckCircle2, 
  ExternalLink, 
  FileText, 
  Landmark, 
  MapPin,
  Package, 
  ShieldCheck, 
  User 
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
// Removed manual verification import
export default async function AdminOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const _order = await getOrderById(params.id);

  if (!_order) {
    notFound();
  }

  const order = _order as any;

  return (
    <div className="space-y-8 max-w-6xl pb-20">
      <div className="flex items-center gap-4">
        <Link href="/receptionist/orders">
            <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
             Review Order
             <span className="text-muted-foreground font-mono font-medium text-sm">#{order.id.toUpperCase()}</span>
          </h1>
          <p className="text-muted-foreground">Verification and auditing panel for manual clinical transactions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Order Status Card */}
          <Card className="border-none shadow-lg overflow-hidden">
             <div className="h-2 w-full bg-primary/20" />
             <CardHeader className="flex flex-row items-center justify-between">
                <div className="space-y-1">
                    <CardTitle className="text-lg">Distribution Logistics</CardTitle>
                    <CardDescription>Order received on {format(order.createdAt, "PPP")}</CardDescription>
                </div>
                <Badge className="px-4 py-1 text-xs font-bold uppercase tracking-widest">{order.status}</Badge>
             </CardHeader>
             <CardContent>
                <div className="space-y-6">
                    {order.items.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-transparent hover:border-primary/20 transition-colors group">
                           <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden relative">
                                    {/* Product image would go here if available */}
                                    <Package className="w-6 h-6 m-auto absolute inset-0 text-muted-foreground opacity-50" />
                                </div>
                                <div>
                                    <p className="font-bold group-hover:text-primary transition-colors">{item.product.name}</p>
                                    <p className="text-xs text-muted-foreground uppercase tracking-widest">Qty: {item.quantity}</p>
                                </div>
                           </div>
                           <p className="font-bold">${(Number(item.unitPrice) * item.quantity).toFixed(2)}</p>
                        </div>
                    ))}

                    <Separator />
                    
                    <div className="flex flex-col gap-3 text-sm pt-4">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Subtotal</span>
                            <span className="font-medium">${Number(order.subtotal).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-black pt-2 border-t border-dashed">
                            <span>TOTAL SETTLEMENT</span>
                            <span className="text-primary">${Number(order.totalAmount).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
             </CardContent>
          </Card>

          {/* Stripe automates payment fulfillment. Manual verification UI deprecated. */}
        </div>

        <div className="space-y-8">
            <Card className="border-none shadow-md">
                <CardHeader>
                    <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-bold">Metadata</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-start gap-3">
                        <User className="w-4 h-4 text-primary mt-1" />
                        <div>
                            <p className="text-sm font-bold">{order.user?.name || "Guest"}</p>
                            <p className="text-xs text-muted-foreground">{order.user?.email || order.guestEmail}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <Landmark className="w-4 h-4 text-primary mt-1" />
                        <div>
                            <p className="text-sm font-bold uppercase tracking-tighter">{order.paymentMethod}</p>
                            <p className="text-xs text-muted-foreground">Payment Authority</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {(order.addressLine1 || order.city || order.country) && (
            <Card className="border-none shadow-md">
                <CardHeader>
                    <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        Shipping Address
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                    {order.addressLine1 && <p className="text-sm font-semibold">{order.addressLine1}</p>}
                    <p className="text-sm text-muted-foreground">
                        {[order.city, order.country, order.postalCode].filter(Boolean).join(", ")}
                    </p>
                </CardContent>
            </Card>
            )}

            <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10">
                <h4 className="text-xs font-bold uppercase tracking-widest mb-4">Internal Log</h4>
                <div className="space-y-3">
                    <p className="text-[10px] text-muted-foreground">Order Initialized: {format(order.createdAt, "HH:mm:ss")}</p>
                    <p className="text-[10px] text-muted-foreground">Gateway Sync: {order.paymentMethod}</p>
                    <p className="text-[10px] font-bold text-primary">Status Check: Final Settlement Pending</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
