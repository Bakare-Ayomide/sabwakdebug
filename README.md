# SabiWaka - Pharmaceutical Grade E-commerce Platform

SabiWaka is a multi-vendor e-commerce platform and editorial CMS specifically focused on pharmaceutical and health supplements. It features a robust multi-gateway payment system, medical consultation booking, and a staff-driven support ecosystem.

## Core Features

- **Storefront**: Browse products with vendor/price filters, related products, and structured SEO.
- **Dual Payment Gateways**: Automated routing between **Stripe** (US/Global) and **Paystack** (Africa/Nigeria) based on user region.
- **Wallet & Coins**: Purchase "SabiWaka Coins" for seamless booking of medical consultations.
- **Consultation System**: Real-time specialist booking with automated email reminders.
- **Vendor System**: Multi-vendor architecture with an onboarding flow. Approved vendors manage their own catalogs.
- **Admin & Staff Dashboard**: Granular management of Users, Vendors, Products, and Support Tickets.
- **Editorial CMS**: Rich-text blog editor (Tiptap) with moderation and engagement tracking.
- **Infrastructure Monitoring**: Real-time heartbeat monitoring and database latency alerts.

## Infrastructure Stack

- **Framework**: Next.js 14+ (App Router, Dynamic SSR)
- **Database**: MariaDB / MySQL (managed via Prisma with custom pool configuration)
- **Authentification**: NextAuth.js (with 2FA support)
- **Styling**: Tailwind CSS & `shadcn/ui`
- **Images**: Cloudinary
- **Payments**: Stripe & Paystack
- **Email**: NodeMailer (SMTP) with background queueing via RabbitMQ

## Environment Configuration

You must create a `.env` file with the following variables:

```bash
# Database (MariaDB/MySQL)
DATABASE_URL="mysql://user:password@host:3306/dbname"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-secret-key"

# Payments
STRIPE_SECRET_KEY="sk_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_..."
PAYSTACK_SECRET_KEY="sk_..."

# Email (SMTP)
EMAIL_HOST="mail.yourdomain.com"
EMAIL_PORT="465"
EMAIL_USER="noreply@yourdomain.com"
EMAIL_PASS="your-password"
EMAIL_FROM="noreply@yourdomain.com"

# Analytics (PostHog)
NEXT_PUBLIC_POSTHOG_KEY="phc_..."
POSTHOG_PERSONAL_API_KEY="phx_..."
POSTHOG_PROJECT_ID="your-id"

# System CRON
CRON_SECRET="your-secure-secret"
ADMIN_ALERT_EMAIL="admin@yourdomain.com"

# Infrastructure
RABBITMQ_URL="amqps://..."
```

## Setup & Local Development

1. **Install Dependencies**: `npm install`
2. **Setup Database**: `npx prisma generate` followed by `npx prisma db push`
3. **Run Server**: `npm run dev`
4. **Run Background Email Worker**: `npx ts-node src/worker/email-worker.ts`

## Automation & CRON Jobs

Setup the following tasks on `cron-job.org` (require `Authorization: Bearer <CRON_SECRET>`):
- **Heartbeat**: `GET /api/cron/heartbeat` (Every 15m) - Monitors DB health.
- **Reminders**: `POST /api/cron/reminders` (Every 5-10m) - Sends appointment alerts.

---
*Developed for SabiWaka Natural - Production Readiness Phase.*
