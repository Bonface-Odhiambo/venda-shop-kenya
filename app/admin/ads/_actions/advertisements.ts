"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function getAdvertisements() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const ads = await prisma.advertisement.findMany({
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [
        { priority: "desc" },
        { createdAt: "desc" },
      ],
    });

    return ads;
  } catch (error) {
    console.error("Error fetching advertisements:", error);
    throw new Error("Failed to fetch advertisements");
  }
}

export async function createAdvertisement(formData: {
  title: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  placement: string;
  status: string;
  priority: number;
  startDate?: Date;
  endDate?: Date;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const ad = await prisma.advertisement.create({
      data: {
        title: formData.title,
        description: formData.description || null,
        imageUrl: formData.imageUrl,
        linkUrl: formData.linkUrl || null,
        placement: formData.placement as any,
        status: formData.status as any,
        priority: formData.priority,
        startDate: formData.startDate || null,
        endDate: formData.endDate || null,
        createdById: session.user.id,
      },
    });

    revalidatePath("/admin/ads");
    return {
      success: true,
      message: "Advertisement created successfully",
      ad,
    };
  } catch (error) {
    console.error("Error creating advertisement:", error);
    return {
      success: false,
      error: "Failed to create advertisement",
    };
  }
}

export async function updateAdvertisement(
  adId: string,
  formData: {
    title: string;
    description?: string;
    imageUrl: string;
    linkUrl?: string;
    placement: string;
    status: string;
    priority: number;
    startDate?: Date;
    endDate?: Date;
  }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const ad = await prisma.advertisement.update({
      where: { id: adId },
      data: {
        title: formData.title,
        description: formData.description || null,
        imageUrl: formData.imageUrl,
        linkUrl: formData.linkUrl || null,
        placement: formData.placement as any,
        status: formData.status as any,
        priority: formData.priority,
        startDate: formData.startDate || null,
        endDate: formData.endDate || null,
      },
    });

    revalidatePath("/admin/ads");
    return {
      success: true,
      message: "Advertisement updated successfully",
      ad,
    };
  } catch (error) {
    console.error("Error updating advertisement:", error);
    return {
      success: false,
      error: "Failed to update advertisement",
    };
  }
}

export async function deleteAdvertisement(adId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    await prisma.advertisement.delete({
      where: { id: adId },
    });

    revalidatePath("/admin/ads");
    return {
      success: true,
      message: "Advertisement deleted successfully",
    };
  } catch (error) {
    console.error("Error deleting advertisement:", error);
    return {
      success: false,
      error: "Failed to delete advertisement",
    };
  }
}

export async function updateAdStatus(adId: string, status: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const ad = await prisma.advertisement.update({
      where: { id: adId },
      data: { status: status as any },
    });

    revalidatePath("/admin/ads");
    return {
      success: true,
      message: "Advertisement status updated successfully",
      ad,
    };
  } catch (error) {
    console.error("Error updating advertisement status:", error);
    return {
      success: false,
      error: "Failed to update advertisement status",
    };
  }
}

export async function incrementAdView(adId: string) {
  try {
    await prisma.advertisement.update({
      where: { id: adId },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error incrementing ad view:", error);
    return { success: false };
  }
}

export async function incrementAdClick(adId: string) {
  try {
    await prisma.advertisement.update({
      where: { id: adId },
      data: {
        clickCount: {
          increment: 1,
        },
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error incrementing ad click:", error);
    return { success: false };
  }
}
