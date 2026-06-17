"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { sendEmail } from "@/lib/email";

export async function createConsultant(data: {
  email: string;
  name: string;
  jobTitle: string;
  department?: string;
  phoneNumber?: string;
  avatarCloudinaryId?: string;
  consultationFee?: number;
}) {

  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return { error: "User with this email already exists." };
    }

    // Generate a secure magic link token
    const token = crypto.randomBytes(32).toString("hex");

    // Create the User with the CONSULTANT role and an invalid password initially
    const newUser = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        role: "CONSULTANT",
        passwordHash: "$2b$10$invalid_password_hash_placeholder",
        passwordResetToken: token,
        passwordResetExpires: new Date(Date.now() + 1000 * 60 * 60 * 48), // 48 hours validity
      },
    });

    // Create the ConsultantProfile linked to the new user
    await prisma.consultantProfile.create({
      data: {
        userId: newUser.id,
        jobTitle: data.jobTitle,
        department: data.department || null,
        phoneNumber: data.phoneNumber || null,
        avatarCloudinaryId: data.avatarCloudinaryId || null,
        consultationFee: data.consultationFee || 500,
      },

    });


    // Send magic link email to the new consultant
    const magicLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/setup-password?token=${token}`;

    await sendEmail({
      to: newUser.email,
      subject: "Welcome to SabiWaka Natural - Set up your account",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #0f172a;">Welcome to SabiWaka Natural!</h2>
          <p>Hi ${data.name},</p>
          <p>You have been added as a specialist on the SabiWaka Natural platform. To get started and set up your password, please click the button below:</p>
          <div style="margin: 30px 0;">
            <a href="${magicLink}" style="background-color: #020617; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Set Up My Account</a>
          </div>
          <p>This link will expire in 48 hours.</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;" />
          <p style="color: #64748b; font-size: 12px;">If you did not expect this email, please ignore it.</p>
        </div>
      `
    });

    console.log("MAGIC LINK GENERATED AND SENT FOR CONSULTANT:", magicLink);

    revalidatePath("/admin/consultants");

    return {
      success: true,
      message: "Consultant created successfully.",
      magicLink: magicLink // Returning this to the client for testing/development visibility
    };
  } catch (error: any) {
    console.error("Error creating consultant:", error);
    return { error: "Failed to create consultant. Please try again." };
  }
}

export async function getConsultants() {
  const session = await getServerSession(authOptions);

  if (!session || !["ADMIN", "CONSULTANT", "CONSUMER"].includes(session.user.role)) {
    return { error: "Unauthorized" };
  }

  try {
    const consultants = await prisma.consultantProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          }
        },
        availabilities: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return { consultants };
  } catch (error: any) {
    console.error("Error fetching consultants:", error);
    return { error: "Failed to fetch consultants." };
  }
}
