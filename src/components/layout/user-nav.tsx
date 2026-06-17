"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { 
  User, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  LayoutDashboard,
  Store
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Session } from "next-auth";

interface UserNavProps {
  session: Session | null;
}

export function UserNav({ session }: UserNavProps) {
  if (!session) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-muted transition-colors">
            <User className="h-5 w-5 text-muted-foreground" />
          </Button>
        } />
        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-subtle shadow-2xl">
          <DropdownMenuItem render={
            <Link href="/login" className="flex items-center w-full px-2 py-2 text-sm font-medium rounded-xl hover:bg-muted transition-colors">
              Access Portal
            </Link>
          } />
          <DropdownMenuItem render={
            <Link href="/register" className="flex items-center w-full px-2 py-2 text-sm font-medium rounded-xl hover:bg-muted transition-colors">
              Join Network
            </Link>
          } />
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const role = session.user.role;
  const isAdmin = role === "ADMIN";
  const isVendor = role === "VENDOR";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-muted transition-colors relative">
          <User className="h-5 w-5 text-primary" />
          {isAdmin && <ShieldCheck className="absolute -top-1 -right-1 w-3 h-3 text-primary fill-primary" />}
          {isVendor && <Store className="absolute -top-1 -right-1 w-3 h-3 text-primary fill-primary" />}
        </Button>
      } />
      <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl border-subtle shadow-2xl">
        <div className="px-3 py-4 space-y-1">
          <p className="text-xs font-black uppercase tracking-widest text-primary/60">Verified Identity</p>
          <p className="text-sm font-bold truncate">{session.user.email}</p>
          <p className="text-[10px] font-black uppercase tracking-tighter bg-primary/10 text-primary w-fit px-2 py-0.5 rounded-full mt-1">
            {role} PROTOCOL ACTIVE
          </p>
        </div>
        <DropdownMenuSeparator className="my-2" />
        
        {role === "ADMIN" && (
          <DropdownMenuItem render={
            <Link href="/admin" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <LayoutDashboard className="w-4 h-4 text-primary" />
              Executive Dashboard
            </Link>
          } />
        )}

        {role === "ENGINEER" && (
          <DropdownMenuItem render={
            <Link href="/engineer" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <LayoutDashboard className="w-4 h-4 text-primary" />
              System Health
            </Link>
          } />
        )}

        {role === "MODERATOR" && (
          <DropdownMenuItem render={
            <Link href="/moderator" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <LayoutDashboard className="w-4 h-4 text-primary" />
              Moderator Portal
            </Link>
          } />
        )}

        {role === "RECEPTIONIST" && (
          <DropdownMenuItem render={
            <Link href="/receptionist" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <Store className="w-4 h-4 text-primary" />
              Operations Portal
            </Link>
          } />
        )}

        {role === "VENDOR" && (
          <DropdownMenuItem render={
            <Link href="/vendor" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <Store className="w-4 h-4 text-primary" />
              Vendor Portal
            </Link>
          } />
        )}

        {role === "CONSULTANT" && (
          <DropdownMenuItem render={
            <Link href="/consultant" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Consultant Portal
            </Link>
          } />
        )}

        {role === "CONSUMER" && (
          <DropdownMenuItem render={
            <Link href="/consumer" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
              <User className="w-4 h-4 text-primary" />
              Consumer Portal
            </Link>
          } />
        )}

        <DropdownMenuItem render={
          <Link href="/settings/security" className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-muted transition-colors">
            <Settings className="w-4 h-4 text-muted-foreground" />
            Security Settings
          </Link>
        } />

        <DropdownMenuSeparator className="my-2" />
        
        <DropdownMenuItem 
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 w-full px-2 py-2.5 text-sm font-bold rounded-xl hover:bg-destructive/10 text-destructive cursor-pointer transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Terminate Session
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
