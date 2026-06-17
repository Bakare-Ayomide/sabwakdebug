import { getCategories, getVendorsList } from "@/app/actions/admin";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const categories = await getCategories();
  const vendors = await getVendorsList();

  return (
    <div className="container py-10">
      <ProductForm categories={categories} vendors={vendors} />
    </div>
  );
}
