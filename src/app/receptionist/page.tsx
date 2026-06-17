import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingBag, Store, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ReceptionistDashboard() {
  const [pendingOrders, lowStockProducts, totalVendors] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING", paymentStatus: "PAID" } }),
    prisma.product.count({ where: { stockQty: { lte: 5 } } }),
    prisma.vendor.count({ where: { status: "APPROVED" } })
  ]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Operations Portal</h1>
          <p className="text-muted-foreground font-medium">Manage daily logistics, orders, and inventory.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Pending Fulfillment</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-xl">
              <ShoppingBag className="w-4 h-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{pendingOrders}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Orders awaiting shipment</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Low Stock Alerts</CardTitle>
            <div className="p-2 bg-red-500/10 rounded-xl">
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{lowStockProducts}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Products need restocking</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Active Vendors</CardTitle>
            <div className="p-2 bg-green-500/10 rounded-xl">
              <Store className="w-4 h-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalVendors}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Total approved partners</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/receptionist/orders">
          <Button className="h-12 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 px-8">
            Process Orders
          </Button>
        </Link>
        <Link href="/receptionist/products">
          <Button variant="outline" className="h-12 rounded-xl font-bold uppercase tracking-widest border-subtle px-8">
            Manage Inventory
          </Button>
        </Link>
      </div>
    </div>
  );
}
