"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { OrderStatus } from "@/generated/client";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function getOrdersAdmin(query?: string, status?: OrderStatus) {
  if (!(await isAdmin())) throw new Error("Unauthorized");

  const p = prisma as any;
  return await p.order.findMany({
    where: {
      AND: [
        query ? {
          OR: [
            { id: { contains: query } },
            { guestEmail: { contains: query } },
          ],
        } : {},
        status ? { status } : {},
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });
}

export async function getOrderById(id: string) {
  const p = prisma as any;
  return await p.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      user: true,
    },
  });
}

export async function getUserOrders() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error("Unauthorized");

  const p = prisma as any;
  return await p.order.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: {
          product: {
            include: { images: true }
          }
        }
      }
    }
  });
}
