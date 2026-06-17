import { Sidebar } from "./sidebar";
import { MobileSidebar } from "@/components/common/mobile-sidebar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ConsultantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN", "CONSULTANT"].includes(session.user.role)) {
    redirect("/");
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-muted/20">
      <div className="hidden md:flex w-64 flex-col border-r bg-background">
        <Sidebar />
      </div>
      <main className="flex-1 overflow-x-hidden">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b bg-background shadow-sm">
          <MobileSidebar>
            <Sidebar />
          </MobileSidebar>
          <div className="text-xs font-black uppercase tracking-widest text-primary italic">Specialist Portal</div>
        </div>

        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

