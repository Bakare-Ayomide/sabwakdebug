import { getOrdersAdmin } from "@/app/actions/orders";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Eye, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: { q?: string; status?: string };
}) {
  const query = searchParams.q;
  const status = searchParams.status as any;
  
  const orders = await getOrdersAdmin(query, status);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Order Management</h1>
        <p className="text-muted-foreground">Monitor transactions and verify clinical product distribution.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-[400px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by ID or email..." 
            className="pl-10 h-11 rounded-xl"
            defaultValue={query}
          />
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" className="h-11 rounded-xl gap-2 font-semibold">
                <Filter className="w-4 h-4" />
                Filter Status
            </Button>
        </div>
      </div>

      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[180px]">Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>System</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground italic">
                        No orders found in the distribution log.
                    </TableCell>
                </TableRow>
            ) : (
                orders.map((order: any) => {
                    return (
                        <TableRow key={order.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="font-mono text-xs font-bold">
                            #{order.id.slice(-8).toUpperCase()}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                                <span className="text-sm font-semibold">{order.user?.name || "Guest User"}</span>
                                <span className="text-xs text-muted-foreground">{order.guestEmail || order.user?.email}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                                variant="outline" 
                                className={cn(
                                    "text-[10px] uppercase font-bold",
                                    order.status === "PAID" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                    order.status === "PENDING" ? "border-amber-500/50 text-amber-600 bg-amber-500/5" :
                                    "border-slate-500/50 text-slate-600 bg-slate-500/5"
                                )}
                            >
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                                <Badge variant="secondary" className="text-[9px] uppercase tracking-tighter w-fit">
                                    {order.paymentMethod}
                                </Badge>
                                <span className={cn(
                                    "text-[10px] font-bold",
                                    order.paymentStatus === "PAID" ? "text-green-600" : "text-amber-600"
                                )}>
                                    {order.paymentStatus}
                                </span>
                            </div>
                          </TableCell>
                          <TableCell className="font-bold">
                            ${Number(order.totalAmount).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {format(order.createdAt, "MMM d, HH:mm")}
                          </TableCell>
                          <TableCell className="text-right">
                            <Link href={`/receptionist/orders/${order.id}`}>
                              <Button variant="ghost" size="sm" className="h-9 px-4 rounded-lg bg-primary/5 hover:bg-primary/10 text-primary font-bold gap-2">
                                 <Eye className="w-4 h-4" />
                                 Review
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                    );
                })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
