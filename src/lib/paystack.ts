const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE_URL = "https://api.paystack.co";

if (!PAYSTACK_SECRET_KEY) {
  console.warn("PAYSTACK_SECRET_KEY is not defined. Paystack integration will fail at runtime if invoked.");
}

export const paystack = {
  /**
   * Initialize a Paystack transaction.
   * Amount must be in kobo (NGN × 100).
   */
  async initializeTransaction(params: {
    email: string;
    amount: number; // in kobo
    currency?: string;
    reference?: string;
    callback_url?: string;
    metadata?: Record<string, any>;
  }) {
    const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Paystack initialization failed");
    }

    return res.json() as Promise<{
      status: boolean;
      message: string;
      data: {
        authorization_url: string;
        access_code: string;
        reference: string;
      };
    }>;
  },

  /**
   * Verify a Paystack transaction by reference.
   */
  async verifyTransaction(reference: string) {
    const res = await fetch(
      `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Paystack verification failed");
    }

    return res.json() as Promise<{
      status: boolean;
      message: string;
      data: {
        status: string; // "success" | "failed" | "abandoned"
        reference: string;
        amount: number; // in kobo
        currency: string;
        customer: { email: string };
        metadata: Record<string, any>;
      };
    }>;
  },
};
