"use server";

import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
  timeout: 120000, // 2 minutes timeout to avoid hanging
});

export async function uploadToCloudinary(fileBase64: string, folder: string) {
  try {
    // 1. Basic security checks
    if (!fileBase64.startsWith("data:image/")) {
      return { success: false, error: "Invalid file type. Only images are allowed." };
    }

    // Approx size check (Base64 is ~33% larger than binary)
    // 5MB limit = ~6.7M characters
    if (fileBase64.length > 7000000) {
      return { success: false, error: "File too large. Maximum size is 5MB." };
    }

    const result = await cloudinary.uploader.upload(fileBase64, {
      folder: `sabiwaka/${folder}`,
      resource_type: "image",
    });
    return { success: true, publicId: result.public_id, url: result.secure_url };
  } catch (error: any) {
    console.error("Cloudinary upload error:", error);
    return { success: false, error: "Failed to process image upload." };
  }
}
export async function deleteFromCloudinary(publicId: string) {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return { success: true, result };
  } catch (error: any) {
    console.error("Cloudinary delete error:", error);
    return { success: false, error: error.message };
  }
}
