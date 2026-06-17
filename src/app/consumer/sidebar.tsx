"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/logo";
import { LayoutDashboard, ShoppingBag, UserCircle, Settings } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const routes = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      href: "/consumer",
      active: pathname === "/consumer",
    },
    {
      label: "Order History",
      icon: ShoppingBag,
      href: "/consumer/orders",
      active: pathname.startsWith("/consumer/orders"),
    },
    {
      label: "My Wallet",
      icon: ShoppingBag,
      href: "/consumer/wallet",
      active: pathname.startsWith("/consumer/wallet"),
    },
    {
      label: "Consultations",
      icon: UserCircle,
      href: "/consumer/consultations",
      active: pathname.startsWith("/consumer/consultations"),
    },
    {
      label: "Profile Settings",
      icon: UserCircle,
      href: "/consumer/profile",
      active: pathname.startsWith("/consumer/profile"),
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
      <div className="p-4 border-t bg-muted/20">
        <Link href="/settings/security" className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground rounded-xl transition-all duration-200">
          <Settings className="w-5 h-5" />
          Security Settings
        </Link>
      </div>
    </div>
  );
}
