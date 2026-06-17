"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { verify2FA } from "@/app/actions/auth";
import { useModal } from "@/hooks/use-modal";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const twoFASchema = z.object({
  token: z.string().length(6, { message: "Code must be 6 digits." }),
});

export default function TwoFactorPage() {
  const { update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { showError } = useModal();

  const form = useForm<z.infer<typeof twoFASchema>>({
    resolver: zodResolver(twoFASchema),
    defaultValues: {
      token: "",
    },
  });

  async function onSubmit(values: z.infer<typeof twoFASchema>) {
    setLoading(true);
    try {
      const res = await verify2FA(values.token);

      if (res.error) {
        showError("Invalid Code", res.error || "The verification code provided is incorrect or has expired.");
      } else {
        await update({ twoFactorToken: values.token });
        toast.success("Authentication successful");
        router.push("/");
        router.refresh();
      }
    } catch {
      showError("System Fault", "An unexpected error occurred. Please try submitting again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-none shadow-2xl bg-white/50 backdrop-blur-md dark:bg-black/50">
        <CardHeader className="space-y-1 items-center text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">Two-Factor Authentication</CardTitle>
          <CardDescription>
            Enter the 6-digit code from your authenticator app
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="token"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="000000" 
                        {...field} 
                        maxLength={6}
                        className="text-center text-2xl tracking-[0.5em] font-mono h-14"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? "Verifying..." : "Verify"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
