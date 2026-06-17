"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function bookConsultation(data: {
  consultantId: string;
  scheduledAt: Date;
  paymentMethod: "STRIPE" | "COINS";
}) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Not authenticated" };

  try {
    // 1. Fetch Consultant to get the ACTUAL server-side price
    const consultant = await prisma.consultantProfile.findUnique({
      where: { id: data.consultantId },
    });

    if (!consultant) return { error: "Specialist not found." };
    
    // Server-side source of truth for price (1 Coin = $1)
    const actualPrice = Number(consultant.consultationFee);

    if (data.paymentMethod === "COINS") {
      // 2. Start Atomic Transaction
      return await prisma.$transaction(async (tx) => {
        // A. Fetch patient wallet
        const wallet = await tx.wallet.findUnique({
          where: { userId: session.user.id },
        });

        if (!wallet || Number(wallet.coinBalance) < actualPrice) {
          throw new Error("Insufficient Sabiwaka Coins. Please refill your wallet.");
        }

        // B. Check if this exact slot is already booked (Double-booking protection)
        const existingBooking = await tx.consultation.findFirst({
          where: {
            consultantId: data.consultantId,
            scheduledAt: data.scheduledAt,
            status: { in: ["SCHEDULED", "COMPLETED"] }
          }
        });

        if (existingBooking) {
          throw new Error("This slot has just been taken. Please choose another time.");
        }

        // C. Deduct coins securely
        await tx.wallet.update({
          where: { userId: session.user.id },
          data: {
            coinBalance: { decrement: actualPrice }
          }
        });

        // D. Create transaction record
        const bookingRef = `BOOK-${session.user.id.slice(-4)}-${Date.now()}`;
        await tx.coinTransaction.create({
          data: {
            walletId: wallet.id,
            amount: -actualPrice,
            type: "PAYMENT",
            reference: bookingRef
          }
        });

        // E. Create booking
        const booking = await tx.consultation.create({
          data: {
            patientId: session.user.id,
            consultantId: data.consultantId,
            scheduledAt: data.scheduledAt,
            paymentMethod: "COINS" as any,

            pricePaid: actualPrice,
            status: "SCHEDULED"
          }
        });

        return { success: true, bookingId: booking.id };
      });
    }

    return { error: "Direct Stripe payment for sessions is coming soon. Please use Coins." };

  } catch (error: any) {
    console.error("Booking error:", error);
    return { error: error.message || "Failed to complete booking." };
  }
}

