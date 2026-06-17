"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function triggerDbPulse() {
  const start = performance.now();
  let latency = 0;
  
  try {
    // Check connectivity
    await prisma.$queryRaw`SELECT 1`;
    latency = Math.round(performance.now() - start);

    // Save pulse record
    await prisma.siteHeartbeat.create({
      data: {
        dbOk: true,
        notes: `Manual Pulse - Latency: ${latency}ms`
      }
    });

    revalidatePath("/engineer");
    return { success: true, latency };
  } catch (error: any) {
    console.error("Pulse trigger failed:", error);
    
    // Save failure record
    await prisma.siteHeartbeat.create({
      data: {
        dbOk: false,
        notes: `Manual Pulse FAILED: ${error.message}`
      }
    }).catch(() => {});

    revalidatePath("/engineer");
    return { success: false, error: error.message };
  }
}
