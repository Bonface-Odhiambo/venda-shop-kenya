"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function updateGlobalSettings(data: {
  minOrderAmountWholeSale: number;
  commissionPercentage: number;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Update or create global settings
    const result = await prisma.globalSettings.upsert({
      where: { id: "global" }, // Assuming you use a fixed ID
      update: {
        minOrderAmountWholeSale: Number(data.minOrderAmountWholeSale),
        commissionPercentage: Number(data.commissionPercentage),
      },
      create: {
        id: "global",
        minOrderAmountWholeSale: Number(data.minOrderAmountWholeSale),
        commissionPercentage: Number(data.commissionPercentage),
      },
    });

    revalidatePath("/admin/settings");
    return { success: true, message: "Global settings saved successfully" };
  } catch (error) {
    console.error("Error updating global settings:", error);
    return { success: false, error: "Failed to save global settings" };
  }
}

export async function updateDeliverySettings(data: {
  weightBaseWeight: number;
  weightBaseFee: number;
  weightAdditionalKgCost: number;
  weightFragileMultiplier: number;
  volumeBaseVolume: number;
  volumeBaseFee: number;
  volumeAdditionalM3Cost: number;
  volumeFragileMultiplier: number;
  distanceBaseDistance: number;
  distanceBaseFee: number;
  distanceAdditionalKmCost: number;
  distanceFragileMultiplier: number;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Convert all values to numbers to ensure proper data types
    const normalizedData = {
      weightBaseWeight: Number(data.weightBaseWeight),
      weightBaseFee: Number(data.weightBaseFee),
      weightAdditionalKgCost: Number(data.weightAdditionalKgCost),
      weightFragileMultiplier: Number(data.weightFragileMultiplier),
      volumeBaseVolume: Number(data.volumeBaseVolume),
      volumeBaseFee: Number(data.volumeBaseFee),
      volumeAdditionalM3Cost: Number(data.volumeAdditionalM3Cost),
      volumeFragileMultiplier: Number(data.volumeFragileMultiplier),
      distanceBaseDistance: Number(data.distanceBaseDistance),
      distanceBaseFee: Number(data.distanceBaseFee),
      distanceAdditionalKmCost: Number(data.distanceAdditionalKmCost),
      distanceFragileMultiplier: Number(data.distanceFragileMultiplier),
    };

    // Update or create delivery settings
    const result = await prisma.deliverySettings.upsert({
      where: { id: "delivery" }, // Assuming you use a fixed ID
      update: normalizedData,
      create: {
        id: "delivery",
        ...normalizedData,
      },
    });

    revalidatePath("/admin/settings");
    return { success: true, message: "Delivery settings saved successfully" };
  } catch (error) {
    console.error("Error updating delivery settings:", error);
    return { success: false, error: "Failed to save delivery settings" };
  }
}
