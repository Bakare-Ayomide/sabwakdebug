import { prisma } from "./db";

export async function getPublicVendors() {
  return await prisma.vendor.findMany({
    where: {
      status: "APPROVED",
    },
    select: {
      id: true,
      storeName: true,
      slug: true,
      description: true,
      logoCloudinaryId: true,
      accentColour: true,
    },
    orderBy: {
      storeName: "asc",
    },
  });
}
