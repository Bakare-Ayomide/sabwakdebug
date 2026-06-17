"use server";

import { prisma } from "@/lib/db";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { deleteFromCloudinary } from "./cloudinary";

const HERO_CACHE_TAG = "hero-slides";

// ─── Cached Read ──────────────────────────────────────────────────────────────
// Results are cached indefinitely and only invalidated when an admin
// mutates slides (create / update / delete). This eliminates repeated
// DB round-trips on every storefront page visit.
const fetchActiveHeroSlides = unstable_cache(
  async () => {
    try {
      const p = prisma as any;
      return await p.heroSlide.findMany({
        orderBy: { order: "asc" },
        where: { isActive: true },
      });
    } catch (error) {
      console.error("Error fetching hero slides:", error);
      return [];
    }
  },
  [HERO_CACHE_TAG],
  { tags: [HERO_CACHE_TAG] }
);

export async function getHeroSlides() {
  return fetchActiveHeroSlides();
}

export async function getAllHeroSlides() {
  try {
    const p = prisma as any;
    return await p.heroSlide.findMany({
      orderBy: { order: "asc" },
    });
  } catch (error) {
    console.error("Error fetching all hero slides:", error);
    return [];
  }
}

export async function createHeroSlide(data: {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  cloudinaryId: string;
  floatingLabel?: string;
  floatingMetadata?: string;
  floatingText?: string;
}) {
  try {
    const p = prisma as any;
    const slide = await p.heroSlide.create({
      data,
    });
    revalidateTag(HERO_CACHE_TAG, 'max');
    revalidatePath("/admin/hero");
    return { success: true, slide };
  } catch (error: any) {
    console.error("Error creating hero slide:", error);
    return { success: false, error: error.message };
  }
}

export async function updateHeroSlide(
  id: string,
  data: {
    title?: string | null;
    subtitle?: string | null;
    ctaText?: string | null;
    ctaLink?: string | null;
    cloudinaryId?: string;
    order?: number;
    isActive?: boolean;
    floatingLabel?: string | null;
    floatingMetadata?: string | null;
    floatingText?: string | null;
  }
) {
  try {
    const p = prisma as any;
    const oldSlide = await p.heroSlide.findUnique({ where: { id } });
    
    // If we're updating the image, delete the old one
    if (data.cloudinaryId && oldSlide?.cloudinaryId && data.cloudinaryId !== oldSlide.cloudinaryId) {
      await deleteFromCloudinary(oldSlide.cloudinaryId);
    }

    const slide = await p.heroSlide.update({
      where: { id },
      data,
    });
    revalidateTag(HERO_CACHE_TAG, 'max');
    revalidatePath("/admin/hero");
    return { success: true, slide };
  } catch (error: any) {
    console.error("Error updating hero slide:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteHeroSlide(id: string) {
  try {
    const p = prisma as any;
    const slide = await p.heroSlide.findUnique({ where: { id } });
    if (slide?.cloudinaryId) {
      await deleteFromCloudinary(slide.cloudinaryId);
    }
    await p.heroSlide.delete({ where: { id } });
    revalidateTag(HERO_CACHE_TAG, 'max');
    revalidatePath("/admin/hero");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting hero slide:", error);
    return { success: false, error: error.message };
  }
}
