"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getVendorProfile, updateVendorProfile } from "@/app/actions/vendor";
import { ImageUpload } from "@/components/common/image-upload";
import { toast } from "sonner";
import { Palette, Store, Globe, Save, Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  storeName: z.string().min(2, "Store name must be at least 2 characters."),
  contactEmail: z.string().email("Invalid email address."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  accentColour: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color code."),
  logoCloudinaryId: z.string().optional(),
  bannerCloudinaryId: z.string().optional(),
});

export default function VendorProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      storeName: "",
      contactEmail: "",
      description: "",
      accentColour: "#000000",
      logoCloudinaryId: "",
      bannerCloudinaryId: "",
    },
  });

  useEffect(() => {
    async function loadProfile() {
      const profile = await getVendorProfile();
      if (profile) {
        form.reset({
          storeName: profile.storeName,
          contactEmail: profile.contactEmail || "",
          description: profile.description || "",
          accentColour: profile.accentColour || "#000000",
          logoCloudinaryId: profile.logoCloudinaryId || "",
          bannerCloudinaryId: profile.bannerCloudinaryId || "",
        });
      }
      setLoading(false);
    }
    loadProfile();
  }, [form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setSaving(true);
    const result = await updateVendorProfile(values);
    setSaving(false);

    if (result.success) {
      toast.success("Profile updated successfully!");
    } else {
      toast.error("Failed to update profile.");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Store Profile</h1>
          <p className="text-muted-foreground">Customize your storefront branding and information.</p>
        </div>
        <Button 
            onClick={form.handleSubmit(onSubmit)} 
            disabled={saving}
            className="h-11 px-8 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform gap-2"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Branding Sidebar */}
                <div className="space-y-8">
                    <Card className="border-none shadow-md overflow-hidden rounded-3xl">
                        <CardHeader className="bg-primary/5">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                                <Store className="w-4 h-4" />
                                Logo
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <FormField
                                control={form.control}
                                name="logoCloudinaryId"
                                render={({ field }: { field: any }) => (
                                    <FormItem>
                                        <FormControl>
                                            <ImageUpload 
                                                value={field.value} 
                                                onChange={field.onChange} 
                                                onRemove={() => field.onChange("")}
                                                folder="vendors/logos"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-md overflow-hidden rounded-3xl">
                        <CardHeader className="bg-primary/5">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                                <Palette className="w-4 h-4" />
                                Brand Color
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <FormField
                                control={form.control}
                                name="accentColour"
                                render={({ field }: { field: any }) => (
                                    <FormItem>
                                        <FormControl>
                                            <div className="flex items-center gap-4">
                                                <div 
                                                    className="w-12 h-12 rounded-xl border-4 border-white shadow-lg" 
                                                    style={{ backgroundColor: field.value }}
                                                />
                                                <Input {...field} className="h-11 rounded-xl font-mono" />
                                            </div>
                                        </FormControl>
                                        <FormDescription>Primary color for your product badges.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>

                {/* General Info */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-md overflow-hidden rounded-3xl">
                        <CardHeader className="bg-primary/5">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                                <Globe className="w-4 h-4" />
                                Store Banner
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <FormField
                                control={form.control}
                                name="bannerCloudinaryId"
                                render={({ field }: { field: any }) => (
                                    <FormItem>
                                        <FormControl>
                                            <ImageUpload 
                                                aspectRatio="banner"
                                                value={field.value} 
                                                onChange={field.onChange} 
                                                onRemove={() => field.onChange("")}
                                                folder="vendors/banners"
                                                label="Upload Store Banner"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-md overflow-hidden rounded-3xl font-sans">
                        <CardHeader className="border-b bg-muted/30">
                            <CardTitle className="text-lg">General Information</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FormField
                                    control={form.control}
                                    name="storeName"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Display Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} className="h-11 rounded-xl" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="contactEmail"
                                    render={({ field }: { field: any }) => (
                                        <FormItem>
                                            <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Public Contact Email</FormLabel>
                                            <FormControl>
                                                <Input {...field} className="h-11 rounded-xl" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }: { field: any }) => (
                                    <FormItem>
                                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Store Description</FormLabel>
                                        <FormControl>
                                            <Textarea {...field} className="min-h-[150px] rounded-2xl resize-none p-4" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </form>
      </Form>
    </div>
  );
}
