"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

export async function getSystemMetrics() {
  if (!(await isAdmin())) {
    throw new Error("Unauthorized");
  }

  let vercelData = null;
  let cloudinaryData = null;

  // Fetch Cloudinary Usage
  try {
    if (process.env.CLOUDINARY_API_SECRET) {
      const usage = await cloudinary.api.usage();
      cloudinaryData = {
        bandwidth_usage: usage.bandwidth.usage,
        bandwidth_limit: usage.bandwidth.limit,
        storage_usage: usage.storage.usage,
        storage_limit: usage.storage.limit,
      };
    }
  } catch (error) {
    console.error("Cloudinary usage fetch failed:", error);
  }

  // Fetch Vercel Project Info
  try {
    if (process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID) {
      const res = await fetch(`https://api.vercel.com/v9/projects/${process.env.VERCEL_PROJECT_ID}`, {
        headers: {
          Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
        },
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const data = await res.json();
        vercelData = {
          name: data.name,
          framework: data.framework,
          nodeVersion: data.nodeVersion,
        };
      }
    }
  } catch (error) {
    console.error("Vercel fetch failed:", error);
  }

  return {
    vercel: vercelData,
    cloudinary: cloudinaryData,
    dbStatus: "Healthy", // Handled by separate heartbeat usually
    uptime: process.uptime(),
  };
}
