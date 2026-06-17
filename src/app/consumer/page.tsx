import { redirect } from "next/navigation";

export default function ConsumerDashboardIndex() {
  redirect("/consumer/orders");
}
