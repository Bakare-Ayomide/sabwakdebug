import { getBroadcast } from "@/app/actions/broadcast";
import { BroadcastForm } from "@/components/admin/broadcast-form";
import { notFound } from "next/navigation";

export default async function EditBroadcastPage({
  params,
}: {
  params: { id: string };
}) {
  const broadcast = await getBroadcast(params.id);

  if (!broadcast) {
    notFound();
  }

  return (
    <div className="container py-10">
      <BroadcastForm initialData={broadcast} />
    </div>
  );
}
