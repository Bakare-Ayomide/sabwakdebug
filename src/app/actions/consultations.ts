"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getConsultantDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CONSULTANT") {
    return { error: "Unauthorized" };
  }

  try {
    const profile = await prisma.consultantProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        availabilities: true,
        consultations: {
          include: {
            patient: { select: { name: true, email: true, image: true } }
          },
          orderBy: { scheduledAt: 'asc' }
        }
      }
    });

    if (!profile) return { error: "Profile not found." };

    return { profile };
  } catch (error: any) {
    console.error("Dashboard fetch error:", error);
    return { error: "Failed to fetch dashboard data." };
  }
}

export async function updateConsultationStatus(id: string, status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED", meetingLink?: string) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CONSULTANT") {
    return { error: "Unauthorized" };
  }

  try {
    // Verify ownership
    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: { consultant: true }
    });

    if (!consultation || consultation.consultant.userId !== session.user.id) {
      return { error: "Not found or unauthorized." };
    }

    const data: any = { status };
    if (meetingLink !== undefined) {
      data.meetingLink = meetingLink;
    }

    await prisma.consultation.update({
      where: { id },
      data
    });

    revalidatePath("/consultant");
    return { success: true };
  } catch (error) {
    console.error("Update consultation error:", error);
    return { error: "Failed to update consultation." };
  }
}

export async function saveAvailability(availabilities: { dayOfWeek: any; startTime: string; endTime: string }[]) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CONSULTANT") {
    return { error: "Unauthorized" };
  }

  try {
    const profile = await prisma.consultantProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) return { error: "Profile not found." };

    // Simple approach: Delete existing and replace
    await prisma.consultationAvailability.deleteMany({
      where: { consultantId: profile.id }
    });

    await prisma.consultationAvailability.createMany({
      data: availabilities.map(a => ({
        consultantId: profile.id,
        dayOfWeek: a.dayOfWeek,
        startTime: a.startTime,
        endTime: a.endTime
      }))
    });

    revalidatePath("/consultant/availability");
    return { success: true };
  } catch (error) {
    console.error("Save availability error:", error);
    return { error: "Failed to save availability." };
  }
}

export async function getConsultantEarnings() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CONSULTANT") {
    return { error: "Unauthorized" };
  }

  try {
    const profile = await prisma.consultantProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        consultations: {
          where: { status: "COMPLETED" },
          orderBy: { scheduledAt: 'desc' }
        }
      }
    });

    if (!profile) return { error: "Profile not found." };

    const totalEarnings = profile.consultations.reduce((sum: number, c: any) => sum + Number(c.pricePaid), 0);
    const completedCount = profile.consultations.length;

    return { 
      totalEarnings, 
      completedCount, 
      history: profile.consultations 
    };
  } catch (error) {
    console.error("Fetch earnings error:", error);
    return { error: "Failed to fetch earnings." };
  }
}

export async function updateConsultantProfile(data: {
  name?: string;
  jobTitle?: string;
  department?: string;
  phoneNumber?: string;
  avatarCloudinaryId?: string;
  contactVisible?: boolean;
  consultationFee?: number;
}) {

  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CONSULTANT") {
    return { error: "Unauthorized" };
  }

  try {
    const profile = await prisma.consultantProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) return { error: "Profile not found." };

    if (data.name) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { name: data.name }
      });
    }

    await prisma.consultantProfile.update({
      where: { id: profile.id },
      data: {
        jobTitle: data.jobTitle,
        department: data.department,
        phoneNumber: data.phoneNumber,
        avatarCloudinaryId: data.avatarCloudinaryId,
        contactVisible: data.contactVisible,
        consultationFee: data.consultationFee,
      }

    });

    revalidatePath("/consultant/profile");
    return { success: true };
  } catch (error) {
    console.error("Update profile error:", error);
    return { error: "Failed to update profile." };
  }
}



