import Link from "next/link";
import { Logo } from "@/components/common/logo";
import { Mail, MapPin, Phone } from "lucide-react";
import { headers } from "next/headers";
import { organizationContacts } from "@/lib/contact";


export async function Footer() {
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "";
  const { email, offices } = organizationContacts;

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
    <footer className="w-full border-t border-subtle bg-white text-muted-foreground pt-24 pb-12">
      <div className="container grid grid-cols-1 md:grid-cols-[1.8fr_1fr_1fr_1fr] gap-16 lg:gap-24">
        <div className="space-y-10">
          <Logo variant="full" width={100} height={25} className="scale-100" />

          <div className="space-y-6">
            <p className="text-sm leading-relaxed max-w-sm font-medium">
              SabiWaka integrates advanced clinical biotechnology with pharmaceutical-grade standards to deliver precision health solutions through authorized digital distribution.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-start gap-4 text-[11px] font-bold uppercase tracking-widest text-foreground/70 group">
                <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="block">{offices.unitedStates.singleLineAddress}</span>
                  <span className="block">{offices.nigeria.singleLineAddress}</span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-widest text-foreground/70 group">
                <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Phone className="w-4 h-4" />
                </div>
                <span>{offices.unitedStates.phone} / {offices.nigeria.phone}</span>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-widest text-foreground/70 group">
                <div className="w-8 h-8 rounded-lg bg-primary/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all">
                  <Mail className="w-4 h-4" />
                </div>
                <span>{email}</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-foreground text-xs uppercase tracking-widest mb-6">Inventory</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/products" className="hover:text-primary transition-colors">Digital Catalog</Link></li>
            <li><Link href="/products?category=vitamins" className="hover:text-primary transition-colors">Micronutrients</Link></li>
            <li><Link href="/products?category=pharmaceuticals" className="hover:text-primary transition-colors">Core Pharma</Link></li>
            <li><Link href="/vendors" className="hover:text-primary transition-colors">Network Labs</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-foreground text-xs uppercase tracking-widest mb-6">Information</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
            <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
            <li><Link href="/vendors" className="hover:text-primary transition-colors">Partner Registry</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-foreground text-xs uppercase tracking-widest mb-6">Legal</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
            <li><Link href="/shipping" className="hover:text-primary transition-colors">Shipping Policy</Link></li>
            <li><Link href="/returns" className="hover:text-primary transition-colors">Returns & Refunds</Link></li>
          </ul>
        </div>
      </div>

      <div className="container mt-20 pt-8 border-t border-subtle flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest opacity-60">
        <p>© {new Date().getFullYear()} SabiWaka Labs. Authorized Distribution.</p>
        <div className="flex gap-6">
          <span>ISO 9001:2015</span>
          <span>GMP Certified</span>
        </div>
      </div>
    </footer>
  );
}
