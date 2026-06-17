"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { buyCoins } from "@/app/actions/wallet";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PurchaseCoinsButtonProps {
  amount: number;
  label: string;
}

export function PurchaseCoinsButton({ amount, label }: PurchaseCoinsButtonProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleBuy = async (countryCode?: string) => {
    setLoading(true);
    const res = await buyCoins(amount, countryCode);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else if (res.url) {
      window.location.href = res.url;
    }
  };

  const onClickAction = () => {
    // If country is known in profile, just proceed
    if ((session?.user as any)?.country) {
      handleBuy();
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      <Button 
        disabled={loading} 
        variant="outline" 
        onClick={onClickAction}
        className="rounded-xl h-11 text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-primary-foreground border-subtle transition-all"
      >
        {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : label}
      </Button>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">Confirm Your Region</DialogTitle>
            <DialogDescription className="text-sm">
              To process your payment securely and accurately, please tell us where you are purchasing from.
              (You can save this permanently in your Profile Settings).
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-4">
            <Button 
              className="w-full h-12 rounded-xl font-bold tracking-widest uppercase" 
              onClick={() => handleBuy("US")}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "United States (USD)"}
            </Button>
            <Button 
              variant="outline" 
              className="w-full h-12 rounded-xl font-bold tracking-widest uppercase" 
              onClick={() => handleBuy("NG")}
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Other Countries"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
