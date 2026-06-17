import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { Button } from "@/components/ui/button";
import { CartSheet } from "@/components/cart/cart-sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Menu, Search, User, X } from "lucide-react";
import { Suspense } from "react";

import { SearchInput } from "./search-input";
import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UserNav } from "./user-nav";
import { LogOut } from "lucide-react";


export async function Header() {
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "";
  const session = await getServerSession(authOptions);

  // Hide global header on dashboard routes to allow sidebars to take control
  const isDashboard = 
    pathname.startsWith("/admin") || 
    pathname.startsWith("/engineer") || 
    pathname.startsWith("/moderator") || 
    pathname.startsWith("/receptionist") ||
    pathname.startsWith("/vendor") ||
    pathname.startsWith("/consultant") ||
    pathname.startsWith("/tickets");

  if (isDashboard) return null;


  return (
    <header className="sticky top-0 z-50 w-full border-b border-subtle bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="hover:opacity-90 transition-opacity h-8 block">
            <Logo height={24} width={24} />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-tight uppercase">
            <Link href="/products" className="text-muted-foreground hover:text-primary transition-colors">
              Products
            </Link>
            <Link href="/blog" className="text-muted-foreground hover:text-primary transition-colors">
              Blog
            </Link>
            <Link href="/vendors" className="text-muted-foreground hover:text-primary transition-colors">
              Vendors
            </Link>
            <Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Suspense fallback={<div className="w-48 h-10 bg-muted/30 rounded-xl animate-pulse hidden lg:block" />}>
            <SearchInput />
          </Suspense>

          <CartSheet />

          <UserNav session={session} />

          <Sheet>
            <SheetTrigger nativeButton={true} render={
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            } />
            <SheetContent side="right" className="w-[300px] sm:w-[400px] border-l-border bg-background p-0">
              <SheetHeader className="p-6 border-b border-subtle">
                <SheetTitle className="text-left text-xs font-black uppercase tracking-[0.25em] text-primary">
                  Navigation Hub
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col p-6 space-y-8">
                <nav className="flex flex-col gap-1 w-full">
                  {[
                    { label: "Products", href: "/products" },
                    { label: "Blog", href: "/blog" },
                    { label: "Vendors", href: "/vendors" },
                    { label: "About", href: "/about" },
                  ].map((link) => (
                    <SheetClose nativeButton={false} key={link.href} render={
                      <Link
                        href={link.href}
                        className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all"
                      >
                        {link.label}
                      </Link>
                    } />
                  ))}

                  {session && (
                    <div className="pt-4 mt-4 border-t border-subtle flex flex-col gap-1 w-full">
                      <p className="px-4 text-[10px] font-black uppercase tracking-widest text-primary/60 mb-2 text-left">Management Console</p>
                      {session.user.role === "ADMIN" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/admin" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Executive Portal</Link>
                        } />
                      )}
                      {session.user.role === "ENGINEER" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/engineer" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">System Health</Link>
                        } />
                      )}
                      {session.user.role === "MODERATOR" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/moderator" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Moderator Portal</Link>
                        } />
                      )}
                      {session.user.role === "RECEPTIONIST" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/receptionist" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Operations Portal</Link>
                        } />
                      )}
                      {session.user.role === "VENDOR" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/vendor" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Vendor Portal</Link>
                        } />
                      )}
                      {session.user.role === "CONSULTANT" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/consultant" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Consultant Portal</Link>
                        } />
                      )}
                      {session.user.role === "CONSUMER" && (
                        <SheetClose nativeButton={false} render={
                          <Link href="/consumer" className="block w-full text-left text-xl font-black uppercase tracking-tight py-4 px-4 hover:text-primary hover:bg-primary/5 rounded-xl transition-all">Consumer Portal</Link>
                        } />
                      )}
                    </div>
                  )}
                </nav>
                
                <div className="pt-2 space-y-4 w-full">
                  {!session ? (
                    <>
                      <SheetClose nativeButton={false} render={
                        <Link href="/login" className="block w-full">
                          <Button className="w-full h-14 rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-primary/20">
                            Access Portal
                          </Button>
                        </Link>
                      } />
                      <SheetClose nativeButton={false} render={
                        <Link href="/register" className="block w-full">
                          <Button variant="outline" className="w-full h-14 rounded-xl font-bold uppercase tracking-widest border-subtle">
                            Join Network
                          </Button>
                        </Link>
                      } />
                    </>
                  ) : (
                    <div className="space-y-4 w-full">
                      <div className="p-4 rounded-2xl bg-muted/30 border border-subtle w-full text-left">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Authorized Identity</p>
                        <p className="text-sm font-bold truncate">{session.user.email}</p>
                        <p className="text-[8px] font-black bg-primary/10 text-primary px-1.5 py-0.5 rounded-full w-fit mt-1">{session.user.role}</p>
                      </div>
                      <SheetClose nativeButton={false} render={
                        <Link href="/settings/security" className="block w-full">
                          <Button variant="outline" className="w-full h-14 rounded-xl font-bold uppercase tracking-widest border-subtle">
                            Security Settings
                          </Button>
                        </Link>
                      } />
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
