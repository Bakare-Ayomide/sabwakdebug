import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { OrderStatus, PaymentStatus } from "@/generated/client";
import { sendEmail } from "@/lib/email";

export async function POST(req: Request) {
  const body = await req.text();
  const headerList = await headers();
  const signature = headerList.get("Stripe-Signature") as string;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
  }

  const session = event.data.object as any;

  if (event.type === "checkout.session.completed") {
    const reference = (session.payment_intent as string) || session.id;

    // Idempotency check
    const existingTx = await prisma.coinTransaction.findFirst({
      where: { reference }
    });
    const existingOrder = await prisma.order.findUnique({
      where: { paymentIntentId: reference }
    });

    if (existingTx || existingOrder) {
      console.warn(`[STRIPE_WEBHOOK] Reference ${reference} already processed.`);
      return new NextResponse(null, { status: 200 });
    }

    if (session.metadata?.type === "COIN_PURCHASE") {
      const userId = session.metadata.userId;
      const coinAmount = parseInt(session.metadata.coinAmount || "0");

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
              reference: session.payment_intent as string,
            },
          }),
        ]);
      }
      return new NextResponse(null, { status: 200 });
    }

    const userId = session.metadata?.userId !== "guest" ? session.metadata?.userId : null;
    const items = JSON.parse(session.metadata.items);

    // Create Order
    const order = await prisma.order.create({
      data: {
        userId: userId,
        guestEmail: userId ? null : session.customer_email,
        subtotal: session.amount_total / 100,
        tax: 0,
        totalAmount: session.amount_total / 100,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PAID,
        paymentIntentId: session.payment_intent as string,
        addressLine1: session.shipping_details?.address?.line1 || "",
        city: session.shipping_details?.address?.city || "",
        country: session.shipping_details?.address?.country || "",
        postalCode: session.shipping_details?.address?.postal_code || "",
        items: {
          create: items.map((item: any) => ({
            productId: item.id,
            quantity: item.qty,
            unitPrice: item.price || 0,
          })),
        },
      },
    });

    // Reduce stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.id },
        data: {
          stockQty: {
            decrement: item.qty,
          },
        },
      });
    }

    // Send Order Confirmation Email
    const customerEmail = userId ? session.customer_details?.email : session.customer_email;
    if (customerEmail) {
      await sendEmail({
        to: customerEmail,
        subject: `Order Confirmation - SabiWaka #${order.id.slice(-6).toUpperCase()}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h1 style="color: #0f172a;">Thank you for your order!</h1>
            <p>Your order <strong>#${order.id}</strong> has been successfully placed and payment is confirmed.</p>
            <p><strong>Total Amount:</strong> $${(order.totalAmount).toFixed(2)}</p>
            <hr style="border: 1px solid #eee; margin: 20px 0;" />
            <h3>Shipping Address</h3>
            <p>${order.addressLine1}<br/>${order.city}, ${order.country} ${order.postalCode}</p>
            <hr style="border: 1px solid #eee; margin: 20px 0;" />
            <p>You will receive another email once your items are shipped.</p>
            <p style="color: #64748b; font-size: 12px; margin-top: 40px;">SabiWaka Platform</p>
          </div>
        `,
      });
    }
  }

  return new NextResponse(null, { status: 200 });
}
