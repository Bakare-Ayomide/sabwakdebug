"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateTwoFactorSecret, generateTwoFactorOTPAuthUrl, generateTwoFactorQRCode, verifyTwoFactorToken } from "@/lib/two-factor";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "@/lib/email";

export async function get2FASecret() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) return { error: "Not authenticated" };

  const secret = generateTwoFactorSecret();
  const otpauthUrl = generateTwoFactorOTPAuthUrl(session.user.email!, secret);
  const qrCodeUrl = await generateTwoFactorQRCode(otpauthUrl);

  return { secret, qrCodeUrl };
}

export async function enable2FA(secret: string, token: string) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) return { error: "Not authenticated" };

  const isValid = await verifyTwoFactorToken(token, secret);
  if (!isValid) return { error: "Invalid verification code" };

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      twoFactorSecret: secret,
      twoFactorEnabled: true,
    },
  });

  return { success: true };
}

export async function verify2FA(token: string) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return { error: "Not authenticated" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user || !user.twoFactorSecret) {
    return { error: "2FA not set up" };
  }

  const isValid = await verifyTwoFactorToken(token, user.twoFactorSecret);

  if (!isValid) {
    return { error: "Invalid 2FA code" };
  }

  // Session update happens on the client side via update() from useSession
  return { success: true };
}

// ─── Password Reset (Unauthenticated) ────────────────────────────────────────

export async function requestPasswordReset(email: string) {
  try {
    const user = await prisma.user.findUnique({ where: { email } });

    // Rate limiting: Check if a request was made in the last 2 minutes
    if (user && user.passwordResetExpires) {
      const timeSinceLastRequest = Date.now() - (user.passwordResetExpires.getTime() - 1000 * 60 * 60);
      if (timeSinceLastRequest < 1000 * 60 * 2) { // 2 minutes
        console.warn(`[AUTH] Password reset rate limit hit for ${email}`);
        return { success: true }; // Still return success to prevent enumeration
      }
    }

    if (!user) {
      // Return success even if user doesn't exist to prevent email enumeration
      return { success: true };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: token,
        passwordResetExpires: expires,
      },
    });

    const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`;

    await sendEmail({
      to: user.email,
      subject: "SabiWaka — Password Reset Protocol",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #f9fafb;">
          <h1 style="font-size: 24px; font-weight: 900; text-transform: uppercase; color: #111;">Password Reset Protocol</h1>
          <p style="color: #555; margin: 16px 0;">A reset request was initiated for your SabiWaka account. Click the button below to authorize a new password. This link expires in <strong>1 hour</strong>.</p>
          <a href="${resetUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 14px 32px; border-radius: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; text-decoration: none; margin: 20px 0;">
            Reset Credentials
          </a>
          <p style="color: #999; font-size: 12px; margin-top: 32px;">If you did not initiate this request, disregard this transmission. Your credentials remain unchanged.</p>
        </div>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error("Password reset request error:", error);
    return { error: "Failed to process reset request." };
  }
}

export async function resetPassword(token: string, newPassword: string) {
  try {
    const user = await prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return { error: "Reset token is invalid or has expired." };
    }

    if (newPassword.length < 8) {
      return { error: "Password must be at least 8 characters." };
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Reset password error:", error);
    return { error: "Failed to reset password." };
  }
}

// ─── Password Change (Authenticated) ─────────────────────────────────────────

export async function changePassword(currentPassword: string, newPassword: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return { error: "Not authenticated." };

    if (newPassword.length < 8) {
      return { error: "New password must be at least 8 characters." };
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return { error: "User not found." };

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) return { error: "Current password is incorrect." };

    if (currentPassword === newPassword) {
      return { error: "New password must differ from current password." };
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return { success: true };
  } catch (error) {
    console.error("Change password error:", error);
    return { error: "Failed to change password." };
  }
}

// ─── Account Deletion ─────────────────────────────────────────────────────────

export async function deleteAccount(confirmPassword: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return { error: "Not authenticated." };

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return { error: "User not found." };

    // Require password confirmation before deletion
    const isValid = await bcrypt.compare(confirmPassword, user.passwordHash);
    if (!isValid) return { error: "Incorrect password. Deletion aborted." };

    // Invalidate all sessions first
    await prisma.session.deleteMany({ where: { userId: user.id } });

    // Delete the user (cascades to related data per schema)
    await prisma.user.delete({ where: { id: user.id } });

    return { success: true };
  } catch (error) {
    console.error("Account deletion error:", error);
    return { error: "Failed to delete account." };
  }
}

export async function updateProfile(data: { name?: string; bio?: string }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return { error: "Not authenticated" };

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name,
        bio: data.bio,
      },
    });

    return { success: true, user: { name: updatedUser.name, bio: updatedUser.bio } };
  } catch (error) {
    console.error("Profile update error:", error);
    return { error: "Failed to update profile." };
  }
}

export async function setupConsultantPassword(token: string, password: string) {
  try {
    if (!token) return { error: "Invalid token." };
    if (password.length < 8) return { error: "Password must be at least 8 characters." };

    const user = await prisma.user.findUnique({
      where: { passwordResetToken: token },
    });

    if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
      return { error: "Link is invalid or has expired." };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpires: null,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Setup password error:", error);
    return { error: "Failed to set up password." };
  }
}

// ─── Guest Checkout Conversion ───────────────────────────────────────────────

import { stripe } from "@/lib/stripe";

export async function getGuestOrderDetails(orderId: string) {
  try {
    let paymentIntentId = orderId;

    // Check if it's a Stripe session ID
    if (orderId.startsWith("cs_")) {
      const session = await stripe.checkout.sessions.retrieve(orderId);
      paymentIntentId = session.payment_intent as string;
    }

    if (!paymentIntentId) return null;

    const order = await prisma.order.findUnique({
      where: { paymentIntentId },
    });

    if (order && !order.userId && order.guestEmail) {
      return { isGuest: true, email: order.guestEmail };
    }

    return { isGuest: false };
  } catch (error) {
    console.error("[getGuestOrderDetails]", error);
    return null;
  }
}

export async function convertGuestToUser(orderId: string, password: string) {
  try {
    if (password.length < 8) return { error: "Password must be at least 8 characters." };

    let paymentIntentId = orderId;

    if (orderId.startsWith("cs_")) {
      const session = await stripe.checkout.sessions.retrieve(orderId);
      paymentIntentId = session.payment_intent as string;
    }

    if (!paymentIntentId) return { error: "Invalid order." };

    const order = await prisma.order.findUnique({
      where: { paymentIntentId },
    });

    if (!order || order.userId || !order.guestEmail) {
      return { error: "Order is already linked to an account or invalid." };
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({ where: { email: order.guestEmail } });

    if (!user) {
      const passwordHash = await bcrypt.hash(password, 12);
      user = await prisma.user.create({
        data: {
          email: order.guestEmail,
          passwordHash,
          role: "CONSUMER",
          name: "Guest User",
        },
      });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        userId: user.id,
        guestEmail: null,
      },
    });

    return { success: true, email: user.email };
  } catch (error) {
    console.error("[convertGuestToUser]", error);
    return { error: "Failed to create account." };
  }
}
