import { getUsers } from "@/app/actions/admin";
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
import { Role } from "@/generated/client";
import { format } from "date-fns";
import { UserFilters } from "@/components/admin/user-filters";
import { UserDropdownActions } from "@/components/admin/user-dropdown-actions";
import { cn } from "@/lib/utils";
import { Suspense } from "react";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;
  const role = resolvedSearchParams.role as Role | undefined;
  
  const users = await getUsers(query, role);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage all user accounts, roles, and access status.</p>
        </div>
        <Button className="h-11 px-6 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform">
          Create New User
        </Button>
      </div>

      <Suspense fallback={<div className="h-20 w-full bg-muted/20 animate-pulse rounded-2xl" />}>
        <UserFilters />
      </Suspense>

      <div className="rounded-2xl border bg-card text-card-foreground shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[250px]">User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground italic">
                        No users found matching your criteria.
                    </TableCell>
                </TableRow>
            ) : (
                users.map((user) => (
                    <TableRow key={user.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold">{user.name || "N/A"}</span>
                          <span className="text-xs text-muted-foreground font-mono">{user.email}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                            variant="outline" 
                            className={cn(
                                "text-[10px] uppercase font-bold",
                                user.role === "ADMIN" ? "border-red-500/50 text-red-600 bg-red-500/5" :
                                user.role === "MODERATOR" ? "border-indigo-500/50 text-indigo-600 bg-indigo-500/5" :
                                user.role === "VENDOR" ? "border-blue-500/50 text-blue-600 bg-blue-500/5" :
                                "border-slate-500/50 text-slate-600 bg-slate-500/5"
                            )}
                        >
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.suspendedAt ? (
                          <Badge variant="destructive" className="text-[10px] uppercase font-bold">Suspended</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px] uppercase font-bold text-green-600 bg-green-500/10">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(user.createdAt, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <UserDropdownActions user={{
                          id: user.id,
                          role: user.role,
                          suspendedAt: user.suspendedAt
                        }} />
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
