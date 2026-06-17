import { PrismaClient, Role, ProductStatus, VendorStatus } from "../src/generated/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("Password123!", 12);

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@sabiwakanatural.com" },
    update: {},
    create: {
      email: "admin@sabiwakanatural.com",
      passwordHash: hashedPassword,
      role: Role.ADMIN,
    },
  });

  // Create Vendor User
  const vendorUser = await prisma.user.upsert({
    where: { email: "vendor@sabiwakanatural.com" },
    update: {},
    create: {
      email: "vendor@sabiwakanatural.com",
      passwordHash: hashedPassword,
      role: Role.VENDOR,
    },
  });

  // Create Vendor Profile
  const vendor = await prisma.vendor.upsert({
    where: { userId: vendorUser.id },
    update: {},
    create: {
      userId: vendorUser.id,
      storeName: "BioHealth Labs",
      slug: "biohealth-labs",
      description: "Leading providers of clinical-grade supplements.",
      status: VendorStatus.APPROVED,
      contactEmail: "vendor@example.com",
      accentColour: "#10b981", // Emerald 500
    },
  });

  // Create Categories
  const vitamins = await prisma.category.upsert({
    where: { slug: "vitamins" },
    update: {},
    create: { name: "Vitamins", slug: "vitamins" },
  });

  const brainHealth = await prisma.category.upsert({
    where: { slug: "brain-health" },
    update: {},
    create: { name: "Brain Health", slug: "brain-health" },
  });

  // Create Products
  await prisma.product.create({
    data: {
      vendorId: vendor.id,
      name: "NeuroFocus Prime",
      slug: "neurofocus-prime",
      description: "Enhance cognitive function and mental clarity with our patented formula.",
      ingredients: "Bacopa Monnieri, Ginkgo Biloba, L-Theanine",
      supplementFacts: "Serving size: 2 capsules. Servings per container: 30.",
      price: 49.99,
      stockQty: 100,
      status: ProductStatus.PUBLISHED,
      categories: {
        connect: [{ id: brainHealth.id }, { id: vitamins.id }],
      },
      images: {
        create: [
          { cloudinaryId: "sabiwaka/neurofocus-1", isCover: true, sortOrder: 0 },
        ],
      },
    },
  });

  console.log("Seed data created successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
