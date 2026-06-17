import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { createHmac } from "crypto";
import { paystack } from "@/lib/paystack";
import { prisma } from "@/lib/db";
import { OrderStatus, PaymentStatus } from "@/generated/client";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.text();
  const headerList = await headers();
  const signature = headerList.get("x-paystack-signature");

  // Verify Paystack HMAC-SHA512 signature
  const secret = process.env.PAYSTACK_SECRET_KEY!;
  const hash = createHmac("sha512", secret).update(body).digest("hex");

  if (hash !== signature) {
    console.error("[PAYSTACK_WEBHOOK] Invalid signature");
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(body);
  } catch {
    return new NextResponse("Invalid JSON", { status: 400 });
  }

  // Only handle successful charges
  if (event.event !== "charge.success") {
    return new NextResponse(null, { status: 200 });
  }

  const data = event.data;
  const metadata = data.metadata || {};

  try {
    const userId =
      metadata.userId && metadata.userId !== "guest" ? metadata.userId : null;

    // Idempotency: Check if this reference has already been processed
    const existingTx = await prisma.coinTransaction.findFirst({
      where: { reference: data.reference }
    });
    const existingOrder = await prisma.order.findUnique({
      where: { paymentIntentId: data.reference }
    });

    if (existingTx || existingOrder) {
      console.warn(`[PAYSTACK_WEBHOOK] Reference ${data.reference} already processed.`);
      return new NextResponse(null, { status: 200 });
    }

    if (metadata.type === "COIN_PURCHASE") {
      const coinAmount = parseInt(metadata.coinAmount || "0");

      if (userId && coinAmount > 0) {
        let wallet = await prisma.wallet.findUnique({ where: { userId } });
        if (!wallet) {
          wallet = await prisma.wallet.create({ data: { userId, coinBalance: 0 } });
        }

        await prisma.$transaction([
          prisma.wallet.update({
            where: { id: wallet.id },
            data: { coinBalance: { increment: coinAmount } },
          }),
          prisma.coinTransaction.create({
            data: {
              walletId: wallet.id,
              amount: coinAmount,
              type: "PURCHASE",
              reference: data.reference,
            },
          }),
        ]);
      }
      return new NextResponse(null, { status: 200 });
    }

    const items: Array<{ id: string; qty: number; price: number }> = JSON.parse(
      metadata.items || "[]"
    );

    // Amount from Paystack is in kobo → divide by 100 for NGN,
    // but we store totalUSD if available, otherwise fall back to NGN amount
    const totalUSD = metadata.totalUSD
      ? parseFloat(metadata.totalUSD)
      : data.amount / 100 / parseFloat(process.env.USD_TO_NGN_RATE || "1600");

    const order = await prisma.order.create({
      data: {
        userId,
        guestEmail: userId ? null : data.customer?.email,
        subtotal: totalUSD,
        tax: 0,
        totalAmount: totalUSD,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PAID,
        paymentIntentId: data.reference,
        addressLine1: "",
        city: "",
        country: "NG",
        postalCode: "",
        items: {
          create: items.map((item) => ({
            productId: item.id,
            quantity: item.qty,
            unitPrice: item.price || 0,
          })),
        },
      },
    });

    // Decrement stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.id },
        data: { stockQty: { decrement: item.qty } },
      });
    }

    // Send confirmation email
    const customerEmail = data.customer?.email;
    if (customerEmail) {
      await sendEmail({
        to: customerEmail,
        subject: `Order Confirmation - SabiWaka #${order.id.slice(-6).toUpperCase()}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h1 style="color: #0f172a;">Thank you for your order!</h1>
            <p>Your order <strong>#${order.id}</strong> has been successfully placed and payment is confirmed via Paystack.</p>
            <p><strong>Total Paid:</strong> ₦${(data.amount / 100).toLocaleString("en-NG")} (≈ $${totalUSD.toFixed(2)} USD)</p>
            <hr style="border: 1px solid #eee; margin: 20px 0;" />
            <p>You will receive another email once your items are shipped.</p>
            <p style="color: #64748b; font-size: 12px; margin-top: 40px;">SabiWaka Platform</p>
          </div>
        `,
      });
    }
  } catch (error) {
    console.error("[PAYSTACK_WEBHOOK_PROCESSING_ERROR]", error);
    // Still return 200 so Paystack doesn't retry indefinitely
    return new NextResponse(null, { status: 200 });
  }

  return new NextResponse(null, { status: 200 });
}
