"use server";

import { z } from "zod";
import { sendEmail } from "@/lib/email";

const contactSchema = z.object({
  name: z.string().min(2, "Identification required."),
  email: z.string().email("Invalid clinical transmission address."),
  purpose: z.string().min(5, "Inquiry context too brief."),
  message: z.string().min(10, "Transmission payload too small."),
  // The Honeypot field - must be empty
  website: z.string().max(0, { message: "Bot detected. Transmission aborted." }).optional(),
});

export async function submitContactForm(formData: FormData) {
  try {
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      purpose: formData.get("purpose"),
      message: formData.get("message"),
      website: formData.get("website"), // Honeypot
    };

    const validated = contactSchema.safeParse(data);

    if (!validated.success) {
      const issues = validated.error.issues;
      // If it's the honeypot, return a fake success or just error
      if (issues.some(i => i.path.includes("website"))) {
        console.warn("Spam attempt detected and neutralized via honeypot.");
        // We return success to fool the bot into thinking it worked
        return { success: true, message: "Transmission received." };
      }
      return { success: false, error: issues[0].message };
    }

    // Send notification to admin
    if (process.env.ADMIN_ALERT_EMAIL) {
      await sendEmail({
        to: process.env.ADMIN_ALERT_EMAIL,
        subject: `[SabiWaka Natural Contact] New Inquiry from ${validated.data.name}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #0f172a;">New Contact Inquiry</h2>
            <p><strong>Name:</strong> ${validated.data.name}</p>
            <p><strong>Email:</strong> ${validated.data.email}</p>
            <p><strong>Purpose:</strong> ${validated.data.purpose}</p>
            <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border-left: 4px solid #0f172a; margin-top: 15px;">
              ${validated.data.message}
            </div>
            <p style="color: #64748b; font-size: 12px; margin-top: 30px;">SabiWaka Natural Platform Automated Alert</p>
          </div>
        `
      });
    }

    console.log("Valid Contact Received and Admin Notified:", validated.data);



    return {
      success: true,
      message: "Transmission synchronized. Our staff will respond within 24 operational hours."
    };
  } catch (error) {
    console.error("Transmission error:", error);
    return { success: false, error: "System failure during transmission." };
  }
}
