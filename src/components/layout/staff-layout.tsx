import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Sidebar as AdminSidebar } from "@/components/admin/sidebar";
import { Sidebar as EngineerSidebar } from "@/app/engineer/sidebar";
import { Sidebar as ModeratorSidebar } from "@/app/moderator/sidebar";
import { Sidebar as ReceptionistSidebar } from "@/app/receptionist/sidebar";
import { MobileSidebar } from "@/components/common/mobile-sidebar";

export async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) return <>{children}</>;

  const role = session.user.role;

  const SidebarMap: Record<string, any> = {
    ADMIN: AdminSidebar,
    ENGINEER: EngineerSidebar,
    MODERATOR: ModeratorSidebar,
    RECEPTIONIST: ReceptionistSidebar,
  };

  const Sidebar = SidebarMap[role];

  if (!Sidebar) return <>{children}</>;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-muted/20">
      <div className="hidden md:flex w-64 flex-col border-r bg-background shrink-0">
        <Sidebar />
      </div>
      <main className="flex-1 overflow-x-hidden">
        {/* Mobile Header for Staff */}
        <div className="md:hidden flex items-center justify-between p-4 border-b bg-background shadow-sm sticky top-0 z-50">
          <MobileSidebar>
            <Sidebar />
          </MobileSidebar>
          <div className="text-[10px] font-black uppercase tracking-widest text-primary italic">Support Portal</div>
        </div>
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
