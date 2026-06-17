import { getBroadcastsAdmin } from "@/app/actions/broadcast";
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
import { MailPlus, Newspaper } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default async function AdminBroadcastsPage() {
  const broadcasts = await getBroadcastsAdmin();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Broadcasts</h1>
          <p className="text-muted-foreground">Manage and send newsletters and system notifications.</p>
        </div>
        <Link href="/moderator/broadcasts/new">
          <Button className="gap-2 font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform rounded-xl">
            <MailPlus className="w-4 h-4" />
            New Broadcast
          </Button>
        </Link>
      </div>

      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[400px]">Subject</TableHead>
              <TableHead>Audience</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sent At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {broadcasts.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">
                        <div className="flex flex-col items-center gap-2">
                            <Newspaper className="w-8 h-8 opacity-20" />
                            <p>No broadcasts found.</p>
                        </div>
                    </TableCell>
                </TableRow>
            ) : (
                broadcasts.map((b) => (
                    <TableRow key={b.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                            <span className="font-bold">{b.subject}</span>
                            <span className="text-xs text-muted-foreground">Author: {b.author.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-widest">
                          {b.audience}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                b.status === "SENT" ? "border-green-500/50 text-green-600 bg-green-500/5" :
                                b.status === "FAILED" ? "border-red-500/50 text-red-600 bg-red-500/5" :
                                "border-yellow-500/50 text-yellow-600 bg-yellow-500/5"
                            )}
                        >
                          {b.status}
                        </Badge>
                        {b.status === "SENT" && (
                            <div className="text-[10px] text-muted-foreground mt-1">
                                {b.recipientCount} Recipients
                            </div>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-foreground/80 whitespace-nowrap">
                        {b.sentAt ? format(b.sentAt, "MMM d, yyyy h:mm a") : "—"}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <Link href={`/moderator/broadcasts/${b.id}`}>
                            <Button size="sm" variant="outline" className="font-bold rounded-lg hover:bg-primary/5 hover:text-primary transition-colors">
                                {b.status === "DRAFT" ? "Edit" : "View"}
                            </Button>
                        </Link>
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
