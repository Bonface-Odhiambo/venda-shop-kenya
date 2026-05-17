import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { sendDeliveryPersonApprovalEmail, sendDeliveryPersonRejectionEmail } from "@/lib/email-service";

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { personId, status } = await request.json();

    // Validate the status
    const validStatuses = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Update the delivery person status
    const updatedPerson = await prisma.user.update({
      where: {
        id: personId,
        role: "DELIVERY_PERSON",
      },
      data: {
        deliveryPersonStatus: status as any,
      },
      select: {
        id: true,
        name: true,
        email: true,
        deliveryPersonStatus: true,
      },
    });

    // Send appropriate email based on status
    try {
      if (status === "APPROVED") {
        await sendDeliveryPersonApprovalEmail(updatedPerson.email, {
          name: updatedPerson.name,
          email: updatedPerson.email,
        });
      } else if (status === "REJECTED") {
        await sendDeliveryPersonRejectionEmail(updatedPerson.email, updatedPerson.name);
      }
    } catch (emailError) {
      console.error("Failed to send delivery person status email:", emailError);
      // Don't fail the status update if email fails
    }

    return NextResponse.json({
      success: true,
      person: updatedPerson,
    });
  } catch (error) {
    console.error("Error updating delivery person status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
