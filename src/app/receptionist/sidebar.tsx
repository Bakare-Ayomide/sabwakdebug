"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/logo";
import { LayoutDashboard, ShoppingBag, Package, Settings, Store, LifeBuoy, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";


export function Sidebar() {
  const pathname = usePathname();

  const routes = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/receptionist",
      active: pathname === "/receptionist",
    },
    {
      label: "Order Logistics",
      icon: ShoppingBag,
      href: "/receptionist/orders",
      active: pathname.startsWith("/receptionist/orders"),
    },
    {
      label: "Inventory Management",
      icon: Package,
      href: "/receptionist/products",
      active: pathname.startsWith("/receptionist/products"),
    },
    {
      label: "Vendors",
      icon: Store,
      href: "/receptionist/vendors",
      active: pathname.startsWith("/receptionist/vendors"),
    },
    {
      label: "System Support",
      icon: LifeBuoy,
      href: "/tickets",
      active: pathname.startsWith("/tickets"),
    },
  ];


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
      <div className="p-4 border-t bg-muted/20 space-y-2">
        <Link href="/settings/security" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl transition-all duration-200">
          <Settings className="w-5 h-5" />
          Security Settings
        </Link>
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
