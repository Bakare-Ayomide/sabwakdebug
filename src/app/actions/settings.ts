"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function getSystemSettings() {
  const p = prisma as any;
  // We use a singleton with id 'singleton'
  let settings = await p.systemSettings.findUnique({
    where: { id: "singleton" },
  });

  if (!settings) {
    // Initial setup with default values from schema
    settings = await p.systemSettings.create({
      data: { id: "singleton" },
    });
  }

  return settings;
}

export async function updateSystemSettings(data: {
  stripeEnabled?: boolean;
}) {
  if (!(await isAdmin())) throw new Error("Unauthorized");

  const p = prisma as any;
  const settings = await p.systemSettings.update({
    where: { id: "singleton" },
    data,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/checkout");
  
  return { success: true, settings };
}

export async function updateProfile(data: { name?: string; country?: string }) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Not authenticated" };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name,
        country: data.country,
      },
    });

    revalidatePath("/settings/profile");
    return { success: true };
  } catch (error: any) {
    console.error("Update profile error:", error);
    return { error: "Failed to update profile." };
  }
}
