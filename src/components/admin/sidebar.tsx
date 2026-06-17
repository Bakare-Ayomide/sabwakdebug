"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/logo";
import {
  LayoutDashboard,
  Package,
  Users,
  Store,
  FileText,
  BarChart3,
  Settings,
  ShieldCheck,
  Search,
  Mail,
  ShoppingBag,
  Stethoscope,
  LifeBuoy,
  LogOut,
} from "lucide-react";



import { useSession, signOut } from "next-auth/react";

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  const routes = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/admin",
      active: pathname === "/admin",
      roles: ["ADMIN", "MODERATOR", "RECEPTIONIST"],
    },
    {
      label: "Order Log",
      icon: ShoppingBag,
      href: "/admin/orders",
      active: pathname.startsWith("/admin/orders"),
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Inventory",
      icon: Package,
      href: "/admin/products",
      active: pathname.startsWith("/admin/products"),
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Vendors",
      icon: Store,
      href: "/admin/vendors",
      active: pathname.startsWith("/admin/vendors"),
      roles: ["ADMIN", "RECEPTIONIST"],
    },
    {
      label: "Specialists",
      icon: Stethoscope,
      href: "/admin/consultants",
      active: pathname.startsWith("/admin/consultants"),
      roles: ["ADMIN"],
    },


    {
      label: "Blog Posts",
      icon: FileText,
      href: "/admin/blog",
      active: pathname.startsWith("/admin/blog"),
      roles: ["ADMIN", "MODERATOR"],
    },
    {
      label: "User Management",
      icon: Users,
      href: "/admin/users",
      active: pathname.startsWith("/admin/users"),
      roles: ["ADMIN", "MODERATOR"],
    },
    {
      label: "Broadcasts",
      icon: Mail,
      href: "/admin/broadcasts",
      active: pathname.startsWith("/admin/broadcasts"),
      roles: ["ADMIN"],
    },
    {
      label: "Hero Carousel",
      icon: LayoutDashboard,
      href: "/admin/hero",
      active: pathname === "/admin/hero",
      roles: ["ADMIN"],
    },
    {
      label: "System Settings",
      icon: Settings,
      href: "/admin/settings",
      active: pathname === "/admin/settings",
      roles: ["ADMIN"],
    },
    {
      label: "System Support",
      icon: LifeBuoy,
      href: "/tickets",
      active: pathname.startsWith("/tickets"),
      roles: ["ADMIN", "ENGINEER", "MODERATOR", "RECEPTIONIST"],
    },
  ].filter(route => !role || route.roles.includes(role));


  return (
    <div className="flex flex-col h-full bg-white border-r shadow-sm">
      <div className="p-6">
        <Logo className="text-xl" />
      </div>
      <div className="flex-1 px-4 space-y-1">
        {routes.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
              route.active
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <route.icon className={cn("w-5 h-5", route.active ? "text-primary-foreground" : "text-muted-foreground")} />
            {route.label}
          </Link>
        ))}
      </div>

      <div className="p-4 border-t bg-muted/20 space-y-4">
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> System Status
          </p>
          <div className="flex items-center justify-between text-[10px] font-medium">
            <span className="text-muted-foreground">API Integrity:</span>
            <span className="text-green-600 font-bold">STABLE</span>
          </div>
          <div className="flex items-center justify-between text-[10px] font-medium">
            <span className="text-muted-foreground">Main Network:</span>
            <span className="text-green-600 font-bold">CONNECTED</span>
          </div>
        </div>
        
        <button 
          onClick={() => signOut()}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </button>
      </div>

    </div>
  );
}
