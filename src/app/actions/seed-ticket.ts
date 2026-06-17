"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function seedTestTicket() {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "No session" };

  try {
    // Find an engineer to assign to
    const engineer = await prisma.user.findFirst({
      where: { role: "ENGINEER" }
    });

    if (!engineer) return { error: "No engineer found to assign to" };

    const ticket = await prisma.supportTicket.create({
      data: {
        creatorId: session.user.id,
        assignedId: engineer.id,
        title: "Test System Ticket",
        description: "This is a test ticket to verify functionality.",
        status: "OPEN"
      }
    });

    return { success: true, ticket };
  } catch (error: any) {
    return { error: error.message };
  }
}
