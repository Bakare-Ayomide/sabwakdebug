"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid clinical email address."),
  password: z.string().min(8, "Security protocol requires at least 8 characters."),
});

export async function registerUser(data: z.infer<typeof registerSchema>) {
  const { name, email, password } = data;

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "Identity already exists in the system." };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "CONSUMER",
      },
    });

    return { success: true, userId: user.id };
  } catch (error: any) {
    console.error("Registration error:", error);
    return { error: "System fault during initialization." };
  }
}
