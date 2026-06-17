import { getPublicVendors } from "@/lib/vendors";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Microscope, MapPin, ExternalLink, ShieldCheck } from "lucide-react";

export default async function VendorsPage() {
  const vendors = await getPublicVendors();

  return (
    <div className="flex flex-col gap-20 pb-24">
      {/* Hero Section */}
      <section className="py-20 border-b border-subtle bg-muted/10 overflow-hidden relative">
        <div className="container px-4 relative z-10">
          <div className="max-w-3xl space-y-6">
            <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase">Network Labs</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Our synchronized network of certified laboratories ensure the 
              pharmacological integrity of every product in our catalog.
            </p>
          </div>
        </div>
        <Microscope className="absolute right-[-5%] top-1/2 -translate-y-1/2 w-64 h-64 text-primary/10 -rotate-12" />
      </section>

      <section className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {vendors.map((vendor) => (
            <div key={vendor.id} className="group p-8 rounded-[2rem] border border-subtle bg-background hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col h-full">
              <div className="flex items-start justify-between mb-8">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center overflow-hidden border border-subtle group-hover:scale-105 transition-transform">
                  {vendor.logoCloudinaryId ? (
                    <Image 
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,h_128,w_128/v1/${vendor.logoCloudinaryId}`}
                      alt={vendor.storeName}
                      width={64}
                      height={64}
                      className="object-cover"
                    />
                  ) : (
                    <Microscope className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
                <Badge variant="outline" className="font-bold border-subtle flex gap-1 items-center px-3 py-1">
                   <ShieldCheck className="w-3 h-3 text-primary" />
                   Verified
                </Badge>
              </div>

              <div className="space-y-4 flex-1">
                <h3 className="text-2xl font-black uppercase tracking-tight">{vendor.storeName}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                  {vendor.description || "Authorized clinical research partner and pharmaceutical distributor across our synchronized network."}
                </p>
                
              </div>

              <div className="mt-10 pt-8 border-t border-subtle">
                 <Link href={`/products?vendor=${vendor.slug}`}>
                    <div className="flex items-center justify-between group/link">
                       <span className="text-sm font-black uppercase tracking-widest text-foreground group-hover/link:text-primary transition-colors">Catalog Protocol</span>
                       <div className="w-8 h-8 rounded-full border border-subtle flex items-center justify-center group-hover/link:bg-primary group-hover/link:border-primary transition-all">
                          <ExternalLink className="w-3 h-3 group-hover/link:text-white transition-colors" />
                       </div>
                    </div>
                 </Link>
              </div>
            </div>
          ))}

          {vendors.length === 0 && (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-subtle rounded-3xl bg-muted/10">
               <p className="text-muted-foreground font-bold uppercase tracking-widest">Initialization Phase: Waiting for lab sync.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
