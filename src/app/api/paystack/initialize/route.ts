import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { paystack } from "@/lib/paystack";

// Conversion rate: 1 USD → NGN (configurable via env)
const USD_TO_NGN = parseFloat(process.env.USD_TO_NGN_RATE || "1600");

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { items, guestEmail } = await req.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ message: "No items in cart" }, { status: 400 });
    }

    const email = session?.user?.email || guestEmail;
    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    // Sum total in USD → convert to NGN → kobo (multiply by 100)
    const totalUSD = items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );
    const totalNGN = Math.round(totalUSD * USD_TO_NGN);
    const amountInKobo = totalNGN * 100;

    const reference = `SBW-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    const result = await paystack.initializeTransaction({
      email,
      amount: amountInKobo,
      currency: "NGN",
      reference,
      callback_url: `${process.env.NEXTAUTH_URL}/checkout/success`,
      metadata: {
        userId: session?.user?.id || "guest",
        items: JSON.stringify(
          items.map((i: any) => ({ id: i.id, qty: i.quantity, price: i.price }))
        ),
        totalUSD: totalUSD.toFixed(2),
        gateway: "paystack",
      },
    });

    return NextResponse.json({ url: result.data.authorization_url });
  } catch (error: any) {
    console.error("[PAYSTACK_INITIALIZE_ERROR]", error);
    return NextResponse.json(
      { message: error.message || "Payment initialization failed" },
      { status: 500 }
    );
  }
}
