import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Users, Mail, AlertCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ModeratorDashboard() {
  const [draftPosts, pendingComments, activeUsers] = await Promise.all([
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
    prisma.blogComment.count({ where: { status: "PENDING" } }),
    prisma.user.count({ where: { suspendedAt: null } })
  ]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase">Moderator Portal</h1>
          <p className="text-muted-foreground font-medium">Manage content, broadcasts, and community interactions.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Draft Articles</CardTitle>
            <div className="p-2 bg-yellow-500/10 rounded-xl">
              <FileText className="w-4 h-4 text-yellow-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{draftPosts}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Awaiting editorial review</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Pending Comments</CardTitle>
            <div className="p-2 bg-red-500/10 rounded-xl">
              <AlertCircle className="w-4 h-4 text-red-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{pendingComments}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Requires moderation</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-md rounded-3xl overflow-hidden bg-card/50 backdrop-blur-sm border border-white/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary/60">Active Community</CardTitle>
            <div className="p-2 bg-green-500/10 rounded-xl">
              <Users className="w-4 h-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{activeUsers}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter mt-1">Total registered users</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4">
        <Link href="/moderator/blog">
          <Button className="h-12 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20 px-8">
            Manage Blog
          </Button>
        </Link>
        <Link href="/moderator/broadcasts">
          <Button variant="outline" className="h-12 rounded-xl font-bold uppercase tracking-widest border-subtle px-8">
            Send Broadcast
          </Button>
        </Link>
      </div>
    </div>
  );
}
