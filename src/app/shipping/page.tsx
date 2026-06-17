import { Truck, Box, Globe, ShieldCheck } from "lucide-react";

export default function ShippingPage() {
  return (
    <div className="flex flex-col gap-12 pb-24">
      <section className="py-20 border-b border-subtle bg-muted/10">
        <div className="container px-4">
          <h1 className="text-4xl font-black uppercase tracking-tight">Logistics Protocol</h1>
          <p className="text-muted-foreground mt-4">Cold-Chain & Pharmaceutical Distribution Guidelines</p>
        </div>
      </section>

      <section className="container px-4">
        <div className="max-w-3xl space-y-12">
          <div className="space-y-4">
             <h3 className="text-xl font-bold uppercase tracking-tight flex items-center gap-3 text-primary">
                <Truck className="w-5 h-5" /> Express Clinical Delivery
             </h3>
             <p className="text-muted-foreground leading-relaxed">
               All pharmaceutical-grade products are shipped via temperature-controlled logistics to ensure molecular stability. 
               Distribution latency varies by region but typically adheres to the following thresholds:
             </p>
             <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                <li>Local Hub Distribution: 2-4 Operational Days</li>
                <li>Regional Network Transfer: 5-7 Operational Days</li>
                <li>Global Integrated Logistics: 10-14 Operational Days</li>
             </ul>
          </div>
          
          <div className="p-8 rounded-3xl bg-slate-900 text-white">
             <div className="flex items-start gap-6">
                <Box className="w-10 h-10 text-primary shrink-0" />
                <div className="space-y-2">
                   <h4 className="font-bold">Sterile Packaging Protocol</h4>
                   <p className="text-sm opacity-80">
                      Orders are processed in a Level-2 cleanroom environment. 
                      Each package includes a verification seal; do not accept shipments with compromised clinical seals.
                   </p>
                </div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}
