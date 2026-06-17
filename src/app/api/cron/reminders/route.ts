import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // 1. Verify CRON_SECRET to protect the endpoint
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const now = new Date();

    // 2. Fetch pending consultations that need reminders
    const pendingReminders = await prisma.consultation.findMany({
      where: {
        status: "SCHEDULED",
        reminderEnabled: true,
        reminderSentAt: null,
      },
      include: {
        patient: { select: { email: true, name: true } },
        consultant: { include: { user: { select: { email: true, name: true } } } }
      }
    });

    let sentCount = 0;

    for (const consultation of pendingReminders) {
      const scheduledTime = new Date(consultation.scheduledAt);
      const reminderWindowStart = new Date(scheduledTime.getTime() - (consultation.reminderMinutesBefore * 60 * 1000));

      // If we are past the reminder window start time, send the reminder
      if (now >= reminderWindowStart) {
        console.log(`[CRON] Sending reminder for Consultation #${consultation.id}`);
        console.log(`[CRON] To Patient: ${consultation.patient.email} | To Consultant: ${consultation.consultant.user.email}`);

        // Send reminder emails to both patient and consultant
        await sendEmail({
          to: consultation.patient.email,
          subject: "Upcoming Consultation Reminder - SabiWaka Natural",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
              <h2 style="color: #0f172a;">Session Reminder</h2>
              <p>Hi ${consultation.patient.name || 'there'},</p>
              <p>This is a reminder that your consultation with <strong>${consultation.consultant.user.name}</strong> is starting in <strong>${consultation.reminderMinutesBefore} minutes</strong>.</p>
              <p>Please ensure you are ready and have a stable internet connection.</p>
              <hr style="border: 1px solid #eee; margin: 20px 0;" />
              <p style="color: #64748b; font-size: 12px;">SabiWaka Natural Platform</p>
            </div>
          `
        });

        await sendEmail({
          to: consultation.consultant.user.email,
          subject: "Upcoming Specialist Session Reminder - SabiWaka Natural",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
              <h2 style="color: #0f172a;">Session Reminder</h2>
              <p>Hi ${consultation.consultant.user.name},</p>
              <p>Your scheduled session with <strong>${consultation.patient.name || 'a patient'}</strong> is starting in <strong>${consultation.reminderMinutesBefore} minutes</strong>.</p>
              <hr style="border: 1px solid #eee; margin: 20px 0;" />
              <p style="color: #64748b; font-size: 12px;">SabiWaka Platform</p>
            </div>
          `
        });

        // Update record so we don't send it again
        await prisma.consultation.update({
          where: { id: consultation.id },
          data: { reminderSentAt: new Date() }
        });

        sentCount++;
      }
    }

    return NextResponse.json({
      success: true,
      processed: pendingReminders.length,
      sent: sentCount
    });

  } catch (error) {
    console.error("[CRON] Error processing reminders:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
