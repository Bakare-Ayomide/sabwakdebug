"use client";

import { useState } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { upsertProduct } from "@/app/actions/admin";
import { ImageUpload } from "@/components/common/image-upload";
import { toast } from "sonner";
import { Save, Loader2, Package, DollarSign, List, Image as ImageIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Category, Product, ProductImage } from "@/generated/client";
import { MultiSelect } from "@/components/ui/multi-select";

const formSchema = z.object({
  name: z.string().min(2, "Product name is required."),
  slug: z.string().min(2, "Slug is required."),
  description: z.string().min(10, "Description is required."),
  price: z.coerce.number().min(0.01, "Price must be greater than 0."),
  stockQty: z.coerce.number().min(0, "Stock cannot be negative."),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  vendorId: z.string().optional(),
  categoryIds: z.array(z.string()).min(1, "Select at least one category."),
  imageIds: z.array(z.string()).min(1, "Add at least one image."),
});

type ProductFormInput = z.input<typeof formSchema>;
type ProductFormValues = z.output<typeof formSchema>;

interface ProductFormProps {
  initialData?: Product & {
    images: ProductImage[];
    categories: Category[];
  };
  categories: Category[];
  vendors: { id: string; storeName: string }[];
}

import { InlineCategoryCreate } from "../blog/inline-category-create";

export function ProductForm({ initialData, categories: initialCategories, vendors }: ProductFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState(initialCategories);

  const handleCategoryCreated = (newCategory: Category) => {
    setCategories(prev => {
      if (prev.some(c => c.id === newCategory.id)) return prev;
      return [...prev, newCategory];
    });
    // Automatically select the new category
    const currentIds = form.getValues("categoryIds");
    if (!currentIds.includes(newCategory.id)) {
      form.setValue("categoryIds", [...currentIds, newCategory.id], {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };

  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
      ...initialData,
      description: initialData.description || "",
      status: initialData.status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
      price: Number(initialData.price),
      vendorId: initialData.vendorId || "",
      categoryIds: initialData.categories.map(c => c.id),
      imageIds: initialData.images.map(img => img.cloudinaryId),
    } : {
      name: "",
      slug: "",
      description: "",
      price: 0,
      stockQty: 0,
      status: "DRAFT",
      vendorId: undefined,
      categoryIds: [],
      imageIds: [],
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setLoading(true);
    try {
      const result = await upsertProduct({
        id: initialData?.id,
        ...values,
      });
      
      if (result.success) {
        toast.success(initialData ? "Product updated" : "Product created");
        router.push(pathname.startsWith("/receptionist") ? "/receptionist/products" : "/admin/products");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const generateSlug = () => {
    const name = form.getValues("name");
    if (name) {
      form.setValue("slug", name.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, ""));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-20">
        <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {initialData ? "Edit Product" : "New Product"}
              </h1>
              <p className="text-muted-foreground">Define product details, inventory, and categorization.</p>
            </div>
            <Button type="submit" disabled={loading} className="rounded-xl h-11 px-8 font-bold gap-2 shadow-lg shadow-primary/20">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {initialData ? "Save Changes" : "Create Product"}
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                {/* General Info */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            General Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Product Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} onBlur={generateSlug} className="h-11 rounded-xl" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="slug"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest">URL Slug</FormLabel>
                                        <FormControl>
                                            <Input {...field} className="h-11 rounded-xl font-mono text-xs" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Description</FormLabel>
                                    <FormControl>
                                        <Textarea {...field} className="min-h-[150px] rounded-2xl resize-none p-4" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* Images */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" />
                            Product Gallery
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8">
                         <FormField
                            control={form.control}
                            name="imageIds"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {field.value.map((id: string, index: number) => (
                                            <ImageUpload 
                                                key={index}
                                                value={id}
                                                onRemove={() => {
                                                    const newVal = [...field.value];
                                                    newVal.splice(index, 1);
                                                    field.onChange(newVal);
                                                }}
                                                onChange={(newId) => {
                                                    const newVal = [...field.value];
                                                    newVal[index] = newId;
                                                    field.onChange(newVal);
                                                }}
                                                folder="products"
                                            />
                                        ))}
                                        {field.value.length < 4 && (
                                            <ImageUpload 
                                                onChange={(newId) => field.onChange([...field.value, newId])}
                                                onRemove={() => {}}
                                                folder="products"
                                                label="Add Image"
                                            />
                                        )}
                                    </div>
                                    <FormDescription className="pt-2">First image will be the product cover.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-8">
                {/* Pricing & Inventory */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            Pricing & Stock
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Base Price ($)</FormLabel>
                                    <FormControl>
                                        <Input
                                          type="number"
                                          step="0.01"
                                          {...field}
                                          value={typeof field.value === "number" || typeof field.value === "string" ? field.value : ""}
                                          className="h-11 rounded-xl"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="stockQty"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Stock Quantity (Available)</FormLabel>
                                    <FormControl>
                                        <Input
                                          type="number"
                                          {...field}
                                          value={typeof field.value === "number" || typeof field.value === "string" ? field.value : ""}
                                          className="h-11 rounded-xl"
                                          placeholder="0"
                                        />
                                    </FormControl>
                                    <FormDescription className="text-[10px]">
                                        Number of units currently in stock and available for purchase.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="status"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Publication Status</FormLabel>
                                    <FormControl>
                                        <select 
                                            {...field} 
                                            className="w-full h-11 rounded-xl border bg-card px-3 shadow-sm focus:ring-2 focus:ring-primary/20 transition-all font-sans text-sm"
                                        >
                                            <option value="DRAFT">Draft</option>
                                            <option value="PUBLISHED">Published</option>
                                            <option value="ARCHIVED">Archived</option>
                                        </select>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                {/* Classification */}
                <Card className="border-none shadow-md rounded-3xl overflow-hidden">
                    <CardHeader className="bg-primary/5">
                        <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                            <List className="w-4 h-4" />
                            Classification
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-8 space-y-6">
                        <FormField
                            control={form.control}
                            name="vendorId"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Vendor</FormLabel>
                                    <FormControl>
                                        <select 
                                            {...field} 
                                            className="w-full h-11 rounded-xl border bg-card px-3 shadow-sm focus:ring-2 focus:ring-primary/20 transition-all font-sans text-sm"
                                        >
                                            <option value="">SabiWaka Natural (in-house)</option>
                                            {vendors.map(v => (
                                                <option key={v.id} value={v.id}>{v.storeName}</option>
                                            ))}
                                        </select>
                                    </FormControl>
                                    <FormDescription className="text-[10px]">
                                        Leave this as in-house for SabiWaka Natural products.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="categoryIds"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center justify-between">
                                        <FormLabel className="text-[10px] uppercase font-bold tracking-widest">Categories</FormLabel>
                                        <InlineCategoryCreate onCreated={handleCategoryCreated} />
                                    </div>
                                    <FormControl>
                                        <MultiSelect 
                                            options={categories.map(c => ({ label: c.name, value: c.id }))}
                                            selected={field.value}
                                            onChange={field.onChange}
                                            placeholder="Select categories..."
                                        />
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
  );
}
