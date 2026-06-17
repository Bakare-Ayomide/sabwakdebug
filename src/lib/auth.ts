import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { verifyTwoFactorToken } from "@/lib/two-factor";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma as any),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.country = user.country || undefined;
        token.is2FAEnabled = user.twoFactorEnabled;
        token.is2FAVerified = false; // Initially false on new login
        token.twoFactorLoginAt = Date.now();
      }
      
      if (trigger === "update" && token.id) {
        const updatePayload = session as {
          twoFactorToken?: unknown;
          country?: unknown;
          name?: unknown;
        } | null;

        const userRecord = await prisma.user.findUnique({
          where: { id: token.id },
          select: {
            name: true,
            country: true,
            role: true,
            twoFactorEnabled: true,
            twoFactorSecret: true,
          },
        });

        if (userRecord) {
          token.name = userRecord.name;
          token.country = userRecord.country || undefined;
          token.role = userRecord.role;
          token.is2FAEnabled = userRecord.twoFactorEnabled;
        }

        if (
          typeof updatePayload?.twoFactorToken === "string" &&
          userRecord?.twoFactorEnabled &&
          userRecord.twoFactorSecret
        ) {
          token.is2FAVerified = Boolean(
            await verifyTwoFactorToken(updatePayload.twoFactorToken, userRecord.twoFactorSecret)
          );
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.country = token.country as string;
        session.user.is2FAEnabled = token.is2FAEnabled as boolean;
        session.user.is2FAVerified = token.is2FAVerified as boolean;
      }
      return session;
    },
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.passwordHash) {
          throw new Error("Invalid credentials");
        }
        
        if (user.suspendedAt) {
          throw new Error("Account suspended");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          throw new Error("Invalid credentials");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          country: user.country,
          twoFactorEnabled: user.twoFactorEnabled,
        };
      },
    }),
  ],
};
