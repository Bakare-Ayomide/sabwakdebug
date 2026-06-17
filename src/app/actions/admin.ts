"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role, VendorStatus } from "@/generated/client";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendEmail } from "@/lib/email";

async function canManageInventory() {
  const session = await getServerSession(authOptions);
  return ["ADMIN", "RECEPTIONIST"].includes(session?.user?.role as string);
}

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}


export async function getUsers(query?: string, role?: Role) {
  if (!(await isAdmin())) throw new Error("Unauthorized");
  try {
    return await prisma.user.findMany({
      where: {
        AND: [
          query
            ? {
                OR: [
                  { email: { contains: query } },
                  { name: { contains: query } },
                ],
              }
            : {},
          role ? { role } : {},
        ],
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        suspendedAt: true,
        vendorProfile: true,
      },
    });
  } catch (e) {
    console.error("Error fetching users:", e);
    throw new Error("Failed to fetch users.");
  }
}

export async function updateUserRole(userId: string, role: Role) {
  if (!(await isAdmin())) throw new Error("Unauthorized");
  if (!Object.values(Role).includes(role)) {
    console.error(`Invalid role: ${role}`);
    throw new Error("Invalid role");
  }
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    revalidatePath("/admin/users");
  } catch (e) {
    console.error("Error updating user role:", e);
    throw new Error("Failed to update user role");
  }
}

export async function toggleUserStatus(userId: string, isSuspending: boolean) {
  if (!(await isAdmin())) throw new Error("Unauthorized");
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        suspendedAt: isSuspending ? new Date() : null,
      },
    });
    revalidatePath("/admin/users");
  } catch (e) {
    console.error("Error toggling user status:", e);
    throw new Error("Failed to toggle user status");
  }
}

export async function getVendors(status?: string) {
  if (!(await canManageInventory())) throw new Error("Unauthorized");


  return await prisma.vendor.findMany({
    where: status && Object.values(VendorStatus).includes(status as VendorStatus)
      ? { status: status as VendorStatus }
      : {},
    include: {
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
export async function getVendorsList(status?: string) {
  // Compatibility shim that forwards to getVendors
  return getVendors(status);
}

export async function updateVendorStatus(vendorId: string, status: "APPROVED" | "PENDING" | "SUSPENDED") {
  if (!(await isAdmin())) throw new Error("Unauthorized");

  let vendor = await prisma.vendor.findUnique({ where: { id: vendorId } });
  if (!vendor) throw new Error("Vendor not found");

  if (status === "APPROVED" && !vendor.userId) {
    // Check if a user with the contact email already exists
    let user = await prisma.user.findUnique({
      where: { email: vendor.contactEmail }
    });

    if (!user) {
      // Auto-create user
      const rawPassword = crypto.randomBytes(6).toString("hex");
      const passwordHash = await bcrypt.hash(rawPassword, 10);
      
      user = await prisma.user.create({
        data: {
          email: vendor.contactEmail,
          name: vendor.storeName,
          role: "VENDOR",
          passwordHash,
        }
      });

      // Send email with credentials
      await sendEmail({
        to: vendor.contactEmail,
        subject: "SabiWaka Vendor Application Approved",
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h1 style="color: #0f172a;">Welcome to SabiWaka, ${vendor.storeName}!</h1>
            <p>Your vendor application has been <strong>approved</strong>.</p>
            <p>We have automatically created an account for you. Please log in using the credentials below:</p>
            <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0;"><strong>Email:</strong> ${vendor.contactEmail}</p>
              <p style="margin: 8px 0 0 0;"><strong>Password:</strong> <span style="font-family: monospace; font-size: 16px;">${rawPassword}</span></p>
            </div>
            <p><strong>Security Notice:</strong> Please log in and change your password immediately from your account settings.</p>
            <p style="color: #64748b; font-size: 12px; margin-top: 40px;">SabiWaka Platform</p>
          </div>
        `
      });
    } else {
      // User already exists, just upgrade their role
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: "VENDOR" }
      });
    }

    // Update vendor with status and the newly linked userId
    vendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: { status, userId: user.id }
    });
  } else {
    // Normal status update
    vendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: { status },
    });

    if (status === "APPROVED" && vendor.userId) {
      // Ensure role is VENDOR if they already had a userId
      await prisma.user.update({
        where: { id: vendor.userId },
        data: { role: "VENDOR" },
      });
    }
  }

  revalidatePath("/admin/vendors");
  revalidatePath("/admin/users");
}

export async function getProductsAdmin(query?: string) {
  if (!(await canManageInventory())) throw new Error("Unauthorized");


  return await prisma.product.findMany({
    where: query ? {
      OR: [
        { name: { contains: query } },
        { slug: { contains: query } },
      ],
    } : {},
    include: {
      vendor: {
        select: { storeName: true },
      },
      categories: true,
      images: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function upsertProduct(data: {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stockQty: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  vendorId?: string;
  categoryIds: string[];
  imageIds: string[];
}) {
  if (!(await canManageInventory())) throw new Error("Unauthorized");



  const { id, categoryIds, imageIds, vendorId, ...rest } = data;
  let product;
  
  // Clean vendorId to be null if empty string, "undefined", or "none"
  let validVendorId: string | null = null;
  if (vendorId && typeof vendorId === "string" && vendorId.trim() !== "" && vendorId !== "undefined" && vendorId !== "none") {
    validVendorId = vendorId.trim();
  }

  if (id) {
    product = await prisma.product.update({
      where: { id },
      data: {
        ...rest,
        vendorId: validVendorId,
        categories: { set: categoryIds.map(category => ({ id: category })) },
      },
    });
  } else {
    product = await prisma.product.create({
      data: {
        ...rest,
        vendorId: validVendorId,
        categories: { connect: categoryIds.map(category => ({ id: category })) },
      },
    });
  }

  // Update images
  await prisma.productImage.deleteMany({ where: { productId: product.id } });
  if (imageIds.length > 0) {
    await prisma.productImage.createMany({
      data: imageIds.map((cid, i) => ({
        productId: product.id,
        cloudinaryId: cid,
        isCover: i === 0,
        sortOrder: i,
      })),
    });
  }

  revalidatePath("/admin/products");
  revalidatePath("/receptionist/products");
  revalidatePath("/products");
  return { success: true, product };
}

export async function deleteProduct(id: string) {
  if (!(await canManageInventory())) throw new Error("Unauthorized");


  await prisma.product.delete({ where: { id } });

  revalidatePath("/admin/products");
  revalidatePath("/receptionist/products");
  revalidatePath("/products");
  return { success: true };
}

export async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: "asc" },
  });
}

export async function deleteVendor(id: string) {
  if (!(await canManageInventory())) throw new Error("Unauthorized");
  await prisma.product.updateMany({
    where: { vendorId: id },
    data: { vendorId: null },
  });
  await prisma.vendor.delete({ where: { id } });
  revalidatePath("/admin/vendors");
  revalidatePath("/receptionist/vendors");
  revalidatePath("/admin/products");
  revalidatePath("/receptionist/products");
  revalidatePath("/products");
  return { success: true };
}
export async function getDashboardStats() {
  if (!(await isAdmin())) throw new Error("Unauthorized");

  try {
    const now = new Date();
    const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalRevenue,
      orderCount,
      userCount,
      productCount,
      revenueLastMonth,
      ordersLastMonth,
      usersLastMonth,
      productsLastMonth,
      recentOrders,
      topVendors,
    ] = await Promise.all([
      prisma.order.aggregate({ _sum: { totalAmount: true }, where: { paymentStatus: "PAID" } }),
      prisma.order.count(),
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.aggregate({ _sum: { totalAmount: true }, where: { paymentStatus: "PAID", createdAt: { gte: firstDayLastMonth, lte: lastDayLastMonth } } }),
      prisma.order.count({ where: { createdAt: { gte: firstDayLastMonth, lte: lastDayLastMonth } } }),
      prisma.user.count({ where: { createdAt: { gte: firstDayLastMonth, lte: lastDayLastMonth } } }),
      prisma.product.count({ where: { createdAt: { gte: firstDayLastMonth, lte: lastDayLastMonth } } }),
      prisma.order.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { user: { select: { name: true, email: true } } } }),
      prisma.vendor.findMany({ take: 5, include: { _count: { select: { products: true } } }, orderBy: { products: { _count: "desc" } } }),
    ]);

    const calculateGrowth = (current: number, last: number) => {
      if (last === 0) return current > 0 ? 100 : 0;
      return ((current - last) / last) * 100;
    };

    return {
      revenue: {
        value: Number(totalRevenue._sum.totalAmount || 0),
        growth: calculateGrowth(Number(totalRevenue._sum.totalAmount || 0), Number(revenueLastMonth._sum.totalAmount || 0)),
      },
      orders: {
        value: orderCount,
        growth: calculateGrowth(orderCount, ordersLastMonth),
      },
      users: {
        value: userCount,
        growth: calculateGrowth(userCount, usersLastMonth),
      },
      products: {
        value: productCount,
        growth: calculateGrowth(productCount, productsLastMonth),
      },
      recentOrders,
      topVendors,
    };
  } catch (e) {
    console.error("Error fetching dashboard stats:", e);
    throw new Error("Failed to fetch dashboard stats");
  }
}
