"use server";
import { prisma } from "@/lib/db";

export async function debugPrismaKeys() {
  return Object.keys(prisma);
}
