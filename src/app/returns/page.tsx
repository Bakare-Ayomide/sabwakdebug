import { RefreshCw, ShieldAlert, FileCheck, Globe } from "lucide-react";

export default function ReturnsPage() {
  return (
    <div className="flex flex-col gap-12 pb-24">
      <section className="py-20 border-b border-subtle bg-muted/10">
        <div className="container px-4">
          <h1 className="text-4xl font-black uppercase tracking-tight">Refund Protocol</h1>
          <p className="text-muted-foreground mt-4">Clinical Return & Product Stewardship Policy</p>
        </div>
      </section>

      <section className="container px-4">
        <div className="max-w-3xl space-y-12">
          <div className="space-y-4">
             <h3 className="text-xl font-bold uppercase tracking-tight flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-destructive" /> Sterilization Boundary
             </h3>
             <p className="text-muted-foreground leading-relaxed">
               Due to the pharmaceutical nature of our inventory, returns are only authorized for products 
               with an unbroken original clinical seal. Once the vacuum seal is compromised, 
               the item is considered biologially un-exchangeable to ensure network-wide purity.
             </p>
          </div>
          
          <div className="space-y-4">
             <h3 className="text-xl font-bold uppercase tracking-tight flex items-center gap-3 text-primary">
                <FileCheck className="w-5 h-5" /> Return Authentication
             </h3>
             <p className="text-muted-foreground leading-relaxed">
               Authorized returns must be initiated within 7 operational days of delivery. 
               Each return undergoes a verification process by our laboratory technicians 
               before a credit note or refund is issued to the synchronized account.
             </p>
          </div>
        </div>
      </section>
    </div>
  );
}
