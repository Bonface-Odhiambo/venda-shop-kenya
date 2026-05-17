"use server";

import { env } from "@/env";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PayoutMethod } from "@prisma/client";
import { headers } from "next/headers";

export async function becomeDeliveryPersonAction({
  documents,
  locationName,
  latitude,
  longitude,
  phoneNumber,
  payoutMethod,
  payoutNumber,
}: {
  documents: {
    title: string;
    key: string;
    sizeBytes: number;
    name: string;
  }[];
  locationName: string;
  latitude: number;
  longitude: number;
  phoneNumber: string;
  payoutMethod: PayoutMethod;
  payoutNumber: number;
}) {
  try {
    const authenticatedUserId = (
      await auth.api.getSession({
        headers: await headers(),
      })
    )?.user.id;

    if (!authenticatedUserId) {
      return {
        message:
          "You must be logged in to become a delivery person. Please log in and try again.",
        success: false,
      };
    }

    const updatedUser = await prisma.user.update({
      where: { id: authenticatedUserId },
      data: {
        payoutMethod,
        payoutNumber,
        kycDocuments: {
          createMany: {
            data: documents.map((doc) => ({
              title: doc.title,
              // Construct proper Tigris URL: https://bucket.fly.storage.tigris.dev/key
              url: `https://${env.S3_UPLOADS_BUCKET}.fly.storage.tigris.dev/${doc.key}`,
              name: doc.name,
              sizeBytes: doc.sizeBytes,
            })),
          },
        },
        phoneNumber: phoneNumber,
        role: "DELIVERY_PERSON",
        deliveryPersonLocation: {
          create: {
            latitude: latitude,
            longitude: longitude,
            locationName: locationName,
          },
        },
        deliveryPersonStatus: "PENDING",
      },
    });

    return {
      message:
        "Your delivery person application has been submitted successfully.",
      success: true,
      user: {
        id: updatedUser.id,
        role: updatedUser.role,
      },
    };
  } catch (error) {
    console.error("Error in becomeDeliveryPersonAction:", error);
    return {
      message:
        "An error occurred while processing your request. Please try again.",
      success: false,
    };
  }
}
