"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function submitVendorApplication(data: {
  storeName: string;
  legalName: string;
  contactEmail: string;
  description: string;
}) {
  const { storeName, legalName, contactEmail, description } = data;

  try {
    const slug = storeName
      .toLowerCase()
      .replace(/ /g, "-")
      .replace(/[^\w-]+/g, "");

    await prisma.vendor.create({
      data: {
        storeName,
        legalName,
        contactEmail,
        description,
        slug,
        status: "PENDING",
      },
    });

    revalidatePath("/admin/vendors");
    return { success: true };
  } catch (error: any) {
    console.error("Vendor application error:", error);
    return { error: error.message || "Failed to submit application" };
  }
}

export async function getVendorProfile() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") return null;

  return await prisma.vendor.findUnique({
    where: { userId: session.user.id },
  });
}

export async function updateVendorProfile(data: {
  storeName?: string;
  description?: string;
  logoCloudinaryId?: string;
  bannerCloudinaryId?: string;
  accentColour?: string;
  contactEmail?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "VENDOR") throw new Error("Unauthorized");

  const vendor = await prisma.vendor.update({
    where: { userId: session.user.id },
    data,
  });

  revalidatePath("/vendor/profile");
  return { success: true, vendor };
}
