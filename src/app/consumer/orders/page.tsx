import { getUserOrders } from "@/app/actions/orders";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ConsumerOrdersPage() {
  const orders = await getUserOrders();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "DELIVERED": return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case "SHIPPED": return <Truck className="w-5 h-5 text-blue-500" />;
      default: return <Clock className="w-5 h-5 text-orange-500" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Order History</h1>
          <p className="text-muted-foreground font-medium">Track and manage your past purchases.</p>
        </div>
      </div>

      <div className="space-y-6">
        {orders.length === 0 ? (
          <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center">
              <Package className="w-16 h-16 text-muted-foreground/30 mb-4" />
              <p className="text-lg font-black uppercase tracking-tight">No Orders Yet</p>
              <p className="text-sm text-muted-foreground">You haven't placed any orders on SabiWaka.</p>
              <Link href="/products" className="mt-6">
                <Button className="rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20">
                  Start Shopping
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          orders.map((order: any) => (
            <Card key={order.id} className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10 transition-all hover:shadow-xl group">
              <CardHeader className="bg-primary/5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-primary/10">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-background rounded-xl shadow-sm">
                    {getStatusIcon(order.status)}
                  </div>
                  <div>
                    <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                      Order #{order.id.slice(-6).toUpperCase()}
                      <Badge variant="outline" className="text-[10px] uppercase tracking-widest bg-background">
                        {order.status}
                      </Badge>
                    </CardTitle>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                      Placed on {format(new Date(order.createdAt), "MMM do, yyyy")}
                    </p>
                  </div>
                </div>
                <div className="text-right flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto">
                   <p className="text-2xl font-black">${Number(order.totalAmount).toLocaleString()}</p>
                   <Badge variant={order.paymentStatus === "PAID" ? "default" : "secondary"} className="text-[10px] uppercase tracking-widest">
                     {order.paymentStatus}
                   </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <p className="text-xs font-black uppercase tracking-widest text-muted-foreground border-b pb-2">Items Included</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {order.items.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-4 p-3 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all">
                        <div className="w-16 h-16 rounded-xl bg-background border flex-shrink-0 flex items-center justify-center overflow-hidden">
                          {item.product.images?.[0]?.cloudinaryId ? (
                            <img 
                              src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,w_64,h_64/${item.product.images[0].cloudinaryId}`}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-6 h-6 text-muted-foreground/50" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold line-clamp-1">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">Qty: {item.quantity} × ${Number(item.price).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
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
