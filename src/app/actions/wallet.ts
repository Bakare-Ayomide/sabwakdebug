"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import { paystack } from "@/lib/paystack";
import { z } from "zod";

const buyCoinsSchema = z.object({
  amountInUsd: z.number().min(5, "Minimum purchase is $5").max(1000, "Maximum purchase is $1,000"),
  countryCode: z.string().length(2).optional(),
});

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16" as any, 
});

export async function getWallet() {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Not authenticated" };

  try {
    let wallet = await prisma.wallet.findUnique({
      where: { userId: session.user.id },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: { userId: session.user.id, coinBalance: 0 },
        include: { transactions: true }
      });
    }

    return { wallet };
  } catch (error) {
    console.error("Fetch wallet error:", error);
    return { error: "Failed to fetch wallet." };
  }
}

export async function buyCoins(rawAmount: number, rawCountryCode?: string) {
  const session = await getServerSession(authOptions);
  if (!session) return { error: "Not authenticated" };

  // 1. Strict Validation
  const validated = buyCoinsSchema.safeParse({ amountInUsd: rawAmount, countryCode: rawCountryCode });
  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  const { amountInUsd, countryCode } = validated.data;

  try {
    // 1 Coin = $1.00 USD
    const coinAmount = amountInUsd; 
    const userCountry = session.user.country || countryCode || "US";

    if (userCountry === "US") {
      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: `${coinAmount} Sabiwaka Coins`,
                description: "Purchase virtual coins for consultation bookings ($1 = 1 Coin)",
              },
              unit_amount: amountInUsd * 100, // Stripe expects cents
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/consumer/wallet?success=true&coins=${coinAmount}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/consumer/wallet?canceled=true`,
        metadata: {
          userId: session.user.id,
          type: "COIN_PURCHASE",
          coinAmount: coinAmount.toString(),
        },
      });

      return { url: stripeSession.url };
    } else {
      const USD_TO_NGN = parseFloat(process.env.USD_TO_NGN_RATE || "1600");
      const totalNGN = Math.round(amountInUsd * USD_TO_NGN);
      const amountInKobo = totalNGN * 100;
      
      const reference = `SBW-COIN-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

      const paystackResult = await paystack.initializeTransaction({
        email: session.user.email || "guest@example.com",
        amount: amountInKobo,
        currency: "NGN",
        reference,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/consumer/wallet?success=true&coins=${coinAmount}`,
        metadata: {
          userId: session.user.id,
          type: "COIN_PURCHASE",
          coinAmount: coinAmount.toString(),
        },
      });

      return { url: paystackResult.data.authorization_url };
    }
  } catch (error) {
    console.error("Payment session error:", error);
    return { error: "Failed to initiate payment." };
  }
}

