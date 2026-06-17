import { getVendors, updateVendorStatus, deleteVendor } from "@/app/actions/admin";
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
import { CheckCircle2, XCircle, Ban, ExternalLink, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function AdminVendorsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status || "PENDING";
  const vendors = await getVendors(status);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendor Management</h1>
          <p className="text-muted-foreground">Review applications and manage vendor status.</p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {["PENDING", "APPROVED", "SUSPENDED"].map((s) => (
          <a
            key={s}
            href={`?status=${s}`}
            className={cn(
              "whitespace-nowrap px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
              status === s 
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            {s}
          </a>
        ))}
      </div>

      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[300px]">Store & Applicant</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Applied On</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vendors.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={4} className="h-48 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-2">
                            <XCircle className="w-8 h-8 opacity-20" />
                            <p>No vendor applications found in this queue.</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                vendors.map((vendor) => (
                    <TableRow key={vendor.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                            {vendor.storeName.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold">{vendor.storeName}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {vendor.user?.email || "No Email Attached"}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                vendor.status === "APPROVED" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                vendor.status === "PENDING" ? "border-yellow-500/50 text-yellow-600 bg-yellow-500/5" :
                                "border-red-500/50 text-red-600 bg-red-500/5"
                            )}
                        >
                          {vendor.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(vendor.createdAt, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {vendor.status === "PENDING" && (
                            <>
                              <form action={async () => {
                                "use server";
                                await updateVendorStatus(vendor.id, "APPROVED");
                              }}>
                                <Button type="submit" size="sm" variant="outline" className="h-8 gap-1.5 border-green-500/20 text-green-600 hover:bg-green-500/5 transition-all">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                                </Button>
                              </form>
                              <form action={async () => {
                                "use server";
                                await deleteVendor(vendor.id);
                              }}>
                                <Button type="submit" size="sm" variant="outline" className="h-8 gap-1.5 border-red-500/20 text-red-600 hover:bg-red-500/5 transition-all">
                                  <XCircle className="w-3.5 h-3.5" /> Delete
                                </Button>
                              </form>
                            </>
                          )}
                          {vendor.status === "APPROVED" && (
                            <>
                              <form action={async () => {
                                "use server";
                                await updateVendorStatus(vendor.id, "SUSPENDED");
                              }}>
                                <Button size="sm" variant="outline" className="h-8 gap-1.5 border-red-500/20 text-red-600 hover:bg-red-500/5 transition-all">
                                  <Ban className="w-3.5 h-3.5" /> Suspend
                                </Button>
                              </form>
                              <form action={async () => {
                                "use server";
                                await deleteVendor(vendor.id);
                              }}>
                                <Button type="submit" size="sm" variant="outline" className="h-8 gap-1.5 border-red-500/20 text-red-600 hover:bg-red-500/5 transition-all">
                                  <XCircle className="w-3.5 h-3.5" /> Delete
                                </Button>
                              </form>
                            </>
                          )}
                          <Button size="icon" variant="ghost" className="h-8 w-8">
                            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground" />
                          </Button>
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
