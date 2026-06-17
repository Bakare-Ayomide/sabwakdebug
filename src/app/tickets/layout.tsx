import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { StaffLayout } from "@/components/layout/staff-layout";


export default async function TicketsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  // Consumers, Vendors, and Consultants are restricted
  const restrictedRoles = ["CONSUMER", "VENDOR", "CONSULTANT"];
  if (restrictedRoles.includes(session.user.role)) {
    redirect("/");
  }

  return (
    <StaffLayout>
      {children}
    </StaffLayout>
  );
}

