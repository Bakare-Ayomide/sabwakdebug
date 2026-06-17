import { z } from "zod";

const envSchema = z.object({
  // Core
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(1),
  NEXTAUTH_URL: z.string().url().optional(),

  // Payments
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  PAYSTACK_SECRET_KEY: z.string().min(1),

  // Email
  EMAIL_HOST: z.string().min(1),
  EMAIL_PORT: z.string().transform((v) => parseInt(v, 10)),
  EMAIL_USER: z.string().email(),
  EMAIL_PASS: z.string().min(1),
  EMAIL_FROM: z.string().email(),

  // Misc
  CRON_SECRET: z.string().min(1),
  ADMIN_ALERT_EMAIL: z.string().email().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
});

export const env = envSchema.parse(process.env);
