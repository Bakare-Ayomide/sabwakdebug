import { PrismaClient } from "@/generated/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import * as mariadb from "mariadb";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Parse the connection string to bypass cPanel TLS timeouts natively
const dbUrl = new URL(process.env.DATABASE_URL || "mysql://localhost");
const poolConfig = {
  host: dbUrl.hostname,
  port: parseInt(dbUrl.port) || 3306,
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: decodeURIComponent(dbUrl.pathname.slice(1)),
  connectionLimit: 50,
  connectTimeout: 10000,
  ssl: { rejectUnauthorized: false }
};

const adapter = new PrismaMariaDb(poolConfig as any);

// Force-clear stale global instance to pick up new schema models
if (globalForPrisma.prisma && (
  !(globalForPrisma.prisma as any).heroSlide || 
  !(globalForPrisma.prisma as any).systemSettings ||
  !(globalForPrisma.prisma as any).consultantProfile ||
  !(globalForPrisma.prisma as any).supportTicket
)) {

  delete (globalForPrisma as any).prisma;
}


export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error", "warn"],
  });


if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
