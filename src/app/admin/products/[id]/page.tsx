import { getCategories, getVendorsList } from "@/app/actions/admin";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const categories = await getCategories();
  const vendors = await getVendorsList();

  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id },
    include: {
      images: true,
      categories: true,
    },
  });

  if (!product) notFound();

  return (
    <div className="container py-10">
      <ProductForm 
        initialData={product} 
        categories={categories} 
        vendors={vendors} 
      />
    </div>
  );
}
