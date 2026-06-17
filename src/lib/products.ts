import { prisma } from "./db";
import { ProductStatus } from "@/generated/client";

export async function getProducts({
  category,
  vendor,
  minPrice,
  maxPrice,
  limit = 20,
}: {
  category?: string;
  vendor?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}) {
  const products = await prisma.product.findMany({
    where: {
      status: ProductStatus.PUBLISHED,
      ...(category && {
        categories: {
          some: {
            slug: category,
          },
        },
      }),
      ...(vendor && {
        vendor: {
          slug: vendor,
        },
      }),
      ...(minPrice !== undefined && {
        price: {
          gte: minPrice,
        },
      }),
      ...(maxPrice !== undefined && {
        price: {
          lte: maxPrice,
        },
      }),
    },
    include: {
      images: {
        where: { isCover: true },
        take: 1,
      },
      vendor: {
        select: {
          storeName: true,
          slug: true,
          accentColour: true,
          logoCloudinaryId: true,
        },
      },
    },
    take: limit,
    orderBy: {
      createdAt: "desc",
    },
  });

  return products.map(p => ({
    ...p,
    price: Number(p.price)
  }));
}

export async function getProductBySlug(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { sortOrder: "asc" },
      },
      vendor: true,
      categories: true,
    },
  });

  if (!product) return null;

  return {
    ...product,
    price: Number(product.price)
  };
}

export async function getRelatedProducts(productId: string, categoryIds: string[]) {
  const products = await prisma.product.findMany({
    where: {
      status: ProductStatus.PUBLISHED,
      id: { not: productId },
      categories: {
        some: {
          id: { in: categoryIds },
        },
      },
    },
    include: {
      images: {
        where: { isCover: true },
        take: 1,
      },
      vendor: {
        select: {
          storeName: true,
          slug: true,
          accentColour: true,
        },
      },
    },
    take: 4,
    orderBy: {
      createdAt: "desc",
    },
  });

  return products.map(p => ({
    ...p,
    price: Number(p.price)
  }));
}
