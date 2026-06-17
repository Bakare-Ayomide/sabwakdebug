"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { sendEmail } from "@/lib/email";

export async function getEngineers() {
  return await prisma.user.findMany({
    where: { role: "ENGINEER" },
    select: { id: true, name: true, email: true }
  });
}

export async function createTicket(data: {
  title: string;
  description: string;
  assignedId: string;
  assetCloudinaryIds?: string[];
  adminNotify?: boolean;
}) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Unauthorized" };

  // Only STAFF (except Consultants/Vendors) can raise tickets
  if (!["ADMIN", "ENGINEER", "MODERATOR", "RECEPTIONIST"].includes(session.user.role)) {
    return { error: "Permission denied. Consumers, Vendors, and Consultants cannot raise system tickets." };
  }

  try {
    const ticket = await prisma.supportTicket.create({
      data: {
        creatorId: session.user.id,
        assignedId: data.assignedId,
        title: data.title,
        description: data.description,
        adminNotify: data.adminNotify || false,
        assets: {
          create: data.assetCloudinaryIds?.map(id => ({ cloudinaryId: id })) || []
        }
      },
      include: { assigned: true, creator: true }
    });

    // Notify assigned engineer
    if (ticket.assigned) {
      await sendEmail({
        to: ticket.assigned.email,
        subject: `[SabiWaka Support] New Ticket Assigned: ${ticket.title}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #1a1a1a;">New Support Ticket Assigned</h2>
            <p><strong>Title:</strong> ${ticket.title}</p>
            <p><strong>From:</strong> ${ticket.creator.name} (${ticket.creator.role})</p>
            <p style="background: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 4px solid #7c3aed;">
              ${ticket.description}
            </p>
            <div style="margin-top: 20px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/tickets/${ticket.id}" 
                 style="display: inline-block; padding: 12px 24px; background: #7c3aed; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">
                View Ticket Details
              </a>
            </div>
          </div>
        `
      });
    }

    revalidatePath("/tickets");
    return { success: true, ticketId: ticket.id };
  } catch (error) {
    console.error("Create ticket error:", error);
    return { error: "Failed to create ticket" };
  }
}

export async function getTickets() {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Unauthorized" };

  try {
    // Restricted access
    if (["CONSUMER", "VENDOR", "CONSULTANT"].includes(session.user.role)) {
      return { error: "Unauthorized" };
    }

    // Admins see everything
    if (session.user.role === "ADMIN") {
      return await prisma.supportTicket.findMany({
        include: { creator: true, assigned: true },
        orderBy: { updatedAt: 'desc' }
      });
    }

    // Others see tickets they created OR are assigned to
    return await prisma.supportTicket.findMany({
      where: {
        OR: [
          { creatorId: session.user.id },
          { assignedId: session.user.id }
        ]
      },
      include: { creator: true, assigned: true },
      orderBy: { updatedAt: 'desc' }
    });
  } catch (error: any) {
    console.error("CRITICAL GET TICKETS ERROR:", {
      message: error.message,
      code: error.code,
      meta: error.meta,
      stack: error.stack
    });
    return { error: `System Error: ${error.message} (Code: ${error.code || 'UNKNOWN'})` };
  }


}

export async function getTicket(id: string) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Unauthorized" };

  try {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        creator: true,
        assigned: true,
        assets: true,
        messages: {
          include: { 
            sender: { select: { id: true, name: true, image: true, role: true } },
            assets: true
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!ticket) return { error: "Ticket not found" };

    const isParticipant = ticket.creatorId === session.user.id || 
                          ticket.assignedId === session.user.id || 
                          session.user.role === "ADMIN";

    if (!isParticipant) return { error: "Unauthorized access to this ticket" };

    return { ticket };
  } catch (error) {
    return { error: "Failed to fetch ticket" };
  }
}

export async function addTicketMessage(data: {
  ticketId: string;
  content: string;
  assetCloudinaryIds?: string[];
}) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Unauthorized" };

  try {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id: data.ticketId },
      include: { creator: true, assigned: true }
    });

    if (!ticket) return { error: "Ticket not found" };

    const isParticipant = ticket.creatorId === session.user.id || 
                          ticket.assignedId === session.user.id || 
                          session.user.role === "ADMIN";
    
    if (!isParticipant) return { error: "Unauthorized" };

    const message = await prisma.supportTicketMessage.create({
      data: {
        ticketId: data.ticketId,
        senderId: session.user.id,
        content: data.content,
        assets: {
          create: data.assetCloudinaryIds?.map(id => ({ 
            cloudinaryId: id,
            ticketId: data.ticketId
          })) || []
        }
      }
    });

    // Notify other participant
    const recipient = session.user.id === ticket.creatorId ? ticket.assigned : ticket.creator;
    if (recipient) {
      await sendEmail({
        to: recipient.email,
        subject: `[SabiWaka Support] New Update on Ticket: ${ticket.title}`,
        html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h3>Update on Ticket #${ticket.id.slice(-6).toUpperCase()}</h3>
            <p><strong>From:</strong> ${session.user.name}</p>
            <p style="background: #f1f1f1; padding: 15px; border-radius: 5px;">${data.content}</p>
            <div style="margin-top: 20px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/tickets/${ticket.id}" 
                 style="display: inline-block; padding: 10px 20px; background: #000; color: #fff; text-decoration: none; border-radius: 5px;">
                Reply in Thread
              </a>
            </div>
          </div>
        `
      });
    }

    // Optional Admin notification
    if (ticket.adminNotify && session.user.role !== "ADMIN") {
      await sendEmail({
        to: process.env.EMAIL_FROM || "admin@sabiwakanatural.com",
        subject: `[Admin Alert] Support Update: ${ticket.title}`,
        html: `
          <p>Admin watch is active for this ticket. Update received from <b>${session.user.name}</b>.</p>
          <p><i>${data.content.slice(0, 100)}...</i></p>
        `
      });
    }

    revalidatePath(`/tickets/${data.ticketId}`);
    return { success: true };
  } catch (error) {
    return { error: "Failed to send message" };
  }
}

export async function toggleAdminNotify(id: string, active: boolean) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") return { error: "Unauthorized" };

  await prisma.supportTicket.update({
    where: { id },
    data: { adminNotify: active }
  });

  revalidatePath(`/tickets/${id}`);
  return { success: true };
}

export async function closeTicket(id: string) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Unauthorized" };

  try {
    const ticket = await prisma.supportTicket.findUnique({
      where: { id }
    });

    if (!ticket) return { error: "Not found" };

    const canClose = ticket.creatorId === session.user.id || 
                     ticket.assignedId === session.user.id || 
                     session.user.role === "ADMIN";

    if (!canClose) return { error: "Unauthorized" };

    await prisma.supportTicket.update({
      where: { id },
      data: { status: "CLOSED" }
    });

    revalidatePath("/tickets");
    revalidatePath(`/tickets/${id}`);
    return { success: true };
  } catch (error) {
    return { error: "Failed to close ticket" };
  }
}
