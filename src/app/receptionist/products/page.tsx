import { getProductsAdmin, deleteProduct } from "@/app/actions/admin";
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
import { Plus, Search, Trash2, Edit, Package, AlertTriangle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;
  const products = await getProductsAdmin(query);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Product Catalog</h1>
          <p className="text-muted-foreground">Manage inventory, pricing, and product status.</p>
        </div>
        <Link href="/receptionist/products/new">
            <Button className="h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform gap-2">
                <Plus className="w-4 h-4" />
                Add Product
            </Button>
        </Link>
      </div>

      <div className="relative group max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <form>
            <input
                name="q"
                defaultValue={query}
                placeholder="Find a product..."
                className="w-full pl-9 pr-4 h-11 bg-card border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-sans"
            />
        </form>
      </div>

      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Product Info</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={7} className="h-48 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-2">
                            <Package className="w-8 h-8 opacity-20" />
                            <p>No products found in the catalog.</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                products.map((product) => (
                    <TableRow key={product.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-muted border">
                            {product.images[0] ? (
                                <Image 
                                    src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_thumb,w_100,h_100,g_auto/${product.images[0].cloudinaryId}`} 
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Package className="w-4 h-4 text-muted-foreground/50" />
                                </div>
                            )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold">{product.name}</span>
                          <div className="flex gap-1 mt-0.5">
                            {product.categories.map((c) => (
                                <span key={c.id} className="text-[9px] uppercase font-bold text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                    {c.name}
                                </span>
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold border-primary/20 text-primary">
                            {product.vendor?.storeName || "SabiWaka Natural"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-bold text-sm">
                        ${Number(product.price).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                            <span className={cn(
                                "text-sm font-bold",
                                product.stockQty <= 5 ? "text-red-600" : "text-muted-foreground"
                            )}>
                                {product.stockQty}
                            </span>
                            {product.stockQty <= 5 && (
                                <AlertTriangle className="w-3 h-3 text-red-600" />
                            )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                product.status === "PUBLISHED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                product.status === "DRAFT" ? "border-yellow-500/50 text-yellow-600 bg-yellow-500/5" :
                                "border-slate-500/50 text-slate-600 bg-slate-500/5"
                            )}
                        >
                          {product.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1">
                            <Link href={`/receptionist/products/${product.id}`}>
                                <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-primary/5 hover:text-primary transition-colors">
                                    <Edit className="w-3.5 h-3.5" />
                                </Button>
                            </Link>
                            <form action={async () => {
                                "use server";
                                await deleteProduct(product.id);
                            }}>
                                <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-destructive/5 hover:text-destructive transition-colors">
                                    <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                            </form>
                        </div>
                      </TableCell>
                    </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
