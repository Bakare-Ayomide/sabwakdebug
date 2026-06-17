"use client";

import { useEffect, useState, useTransition } from "react";
import { getSystemSettings, updateSystemSettings } from "@/app/actions/settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, CreditCard, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getSystemSettings();
        setSettings(data);
      } catch (error) {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">System Configuration</h1>
        <p className="text-muted-foreground">Manage global payment gateways and organizational identity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
            <h3 className="text-lg font-bold">Payment Modules</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
                Platform relies exclusively on clinical-grade Stripe integration for automated settlement and receipt tracking.
            </p>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-none shadow-lg bg-card/50 backdrop-blur-sm overflow-hidden">
            <div className={cn(
                "h-1 w-full",
                settings.stripeEnabled ? "bg-primary" : "bg-slate-300"
            )} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-xl flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Stripe Gateway
                </CardTitle>
                <CardDescription>Primary credit card processing module.</CardDescription>
              </div>
              <Button disabled variant="outline" className="rounded-full px-8 bg-primary/10 text-primary border-primary">
                <ShieldCheck className="w-4 h-4 mr-2" />
                Always Active
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Manual bank transfer protocols have been fully deprecated. All global transactions strictly execute through Stripe.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
