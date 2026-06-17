"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { upsertBroadcast, sendBroadcast } from "@/app/actions/broadcast";
import { toast } from "sonner";
import { Save, Loader2, Send, MailPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Broadcast, BroadcastAudience } from "@/generated/client";
import { RichTextEditor } from "@/components/blog/editor";

const formSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters."),
  content: z.string().min(10, "Content must be at least 10 characters."),
  audience: z.enum(["ALL", "VENDORS", "CONSUMERS", "STAFF"]),
});

interface BroadcastFormProps {
  initialData?: Broadcast;
}

export function BroadcastForm({ initialData }: BroadcastFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
      ...initialData,
    } : {
      subject: "",
      content: "",
      audience: "ALL",
    },
  });

  const isSent = initialData?.status === "SENT";

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // If it's already sent, we shouldn't be editing it.
    if (isSent) return;

    setLoading(true);
    try {
      const result = await upsertBroadcast({
        id: initialData?.id,
        ...values,
      });
      
      if (result.success) {
        toast.success("Broadcast draft saved.");
        router.push("/admin/broadcasts");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to save draft.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSend() {
    if (!initialData?.id) {
        toast.error("Please save the broadcast as a draft first.");
        return;
    }
    
    setIsSending(true);
    try {
        const result = await sendBroadcast(initialData.id);
        if (result.success) {
            toast.success(`Successfully queued to ${result.count} recipients!`);
            router.push("/admin/broadcasts");
        } else {
            toast.error(result.error || "Failed to queue broadcast.");
        }
    } catch (error: any) {
        toast.error(error.message || "Queue error.");
    } finally {
        setIsSending(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {initialData ? "Edit Broadcast" : "New Broadcast"}
              </h1>
              <p className="text-muted-foreground">Draft your newsletter or system announcement.</p>
            </div>
            
            <div className="flex items-center gap-3">
                <Button 
                    type="submit" 
                    disabled={loading || isSent} 
                    variant="outline"
                    className="rounded-xl h-11 px-8 font-bold gap-2"
                >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Draft
                </Button>
                
                {initialData && !isSent && (
                    <Button 
                        type="button"
                        disabled={isSending} 
                        onClick={handleSend}
                        className="rounded-xl h-11 px-8 font-bold gap-2 shadow-lg shadow-primary/20 bg-green-600 hover:bg-green-700 text-white"
                    >
                        {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        Queue to Send
                    </Button>
                )}
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-8">
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="subject"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input 
                                            {...field} 
                                            disabled={isSent}
                                            placeholder="Subject Line..."
                                            className="h-16 rounded-xl text-2xl font-bold border-none bg-muted/30 focus-visible:ring-primary/20 placeholder:text-muted-foreground/50" 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className={isSent ? "opacity-75 pointer-events-none" : ""}>
                                            <RichTextEditor 
                                                content={field.value} 
                                                onChange={field.onChange} 
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-8">
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <MailPlus className="w-4 h-4" />
                            Configuration
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="audience"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Target Audience</FormLabel>
                                    <FormControl>
                                        <select 
                                            {...field} 
                                            disabled={isSent}
                                            className="w-full h-11 rounded-xl border bg-card px-3 shadow-sm focus:ring-2 focus:ring-primary/20 transition-all font-sans text-sm disabled:opacity-50"
                                        >
                                            <option value="ALL">All Users</option>
                                            <option value="CONSUMERS">Consumers Only</option>
                                            <option value="VENDORS">Vendors Only</option>
                                            <option value="STAFF">Staff (Admin/Moderator)</option>
                                        </select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {isSent && (
                            <div className="p-4 rounded-xl bg-green-500/10 text-green-700 border border-green-500/20 text-sm font-medium">
                                This broadcast was already sent and can no longer be edited.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
      </form>
    </Form>
  );
}
