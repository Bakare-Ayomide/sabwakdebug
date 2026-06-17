"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { publishBroadcastEmail } from "@/lib/rabbitmq";
import { BroadcastAudience, Role } from "@/generated/client";

async function isEditorialStaff() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN" || session?.user?.role === "MODERATOR";
}

export async function getBroadcastsAdmin() {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  return await prisma.broadcast.findMany({
    include: {
      author: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBroadcast(id: string) {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");

  return await prisma.broadcast.findUnique({
    where: { id },
  });
}

export async function upsertBroadcast(data: {
  id?: string;
  subject: string;
  content: string;
  audience: BroadcastAudience;
}) {
  const session = await getServerSession(authOptions);
  if (!session || !(await isEditorialStaff())) throw new Error("Unauthorized");

  const { id, ...rest } = data;

  if (id) {
    await prisma.broadcast.update({ where: { id }, data: rest });
  } else {
    await prisma.broadcast.create({ 
      data: {
        ...rest,
        authorId: session.user.id
      } 
    });
  }

  revalidatePath("/admin/broadcasts");
  return { success: true };
}

export async function deleteBroadcast(id: string) {
  if (!(await isEditorialStaff())) throw new Error("Unauthorized");
  await prisma.broadcast.delete({ where: { id } });
  revalidatePath("/admin/broadcasts");
  return { success: true };
}

export async function sendBroadcast(id: string) {
  const session = await getServerSession(authOptions);
  if (!session || !(await isEditorialStaff())) throw new Error("Unauthorized");

  const broadcast = await prisma.broadcast.findUnique({ where: { id } });
  if (!broadcast) throw new Error("Broadcast not found");
  if (broadcast.status !== "DRAFT") throw new Error("Broadcast already sent or failed");

  // Determine audience
  let audienceFilter = {};
  switch (broadcast.audience) {
    case BroadcastAudience.VENDORS:
      audienceFilter = { role: Role.VENDOR };
      break;
    case BroadcastAudience.CONSUMERS:
      audienceFilter = { role: Role.CONSUMER };
      break;
    case BroadcastAudience.STAFF:
      audienceFilter = { role: { in: [Role.ADMIN, Role.MODERATOR, Role.ENGINEER, Role.RECEPTIONIST] } };
      break;
    case BroadcastAudience.ALL:
    default:
      // No filter, send to all users
      break;
  }

  const users = await prisma.user.findMany({
    where: audienceFilter,
    select: { email: true, name: true },
  });

  if (users.length === 0) {
    return { success: false, error: "No users found for this audience." };
  }

  // Enqueue emails to RabbitMQ
  let queuedCount = 0;
  for (const user of users) {
    try {
      await publishBroadcastEmail({
        to: user.email,
        subject: broadcast.subject,
        html: broadcast.content,
        broadcastId: broadcast.id, // For tracking if needed
      });
      queuedCount++;
    } catch (e) {
      console.error(`Failed to queue broadcast for ${user.email}`, e);
    }
  }

  // Mark Broadcast as SENT
  await prisma.broadcast.update({
    where: { id },
    data: {
      status: "SENT",
      sentAt: new Date(),
      recipientCount: queuedCount,
    },
  });

  revalidatePath("/admin/broadcasts");
  return { success: true, count: queuedCount };
}
