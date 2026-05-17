import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { sendSellerApprovalEmail, sendSellerRejectionEmail } from "@/lib/email-service";

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    console.log("Session user:", session?.user);

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sellerId, status } = await request.json();

    // Validate the status
    const validStatuses = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Update the seller status
    const updatedSeller = await prisma.user.update({
      where: {
        id: sellerId,
        role: "SELLER",
      },
      data: {
        sellerStatus: status as any,
      },
      select: {
        id: true,
        name: true,
        email: true,
        sellerStatus: true,
      },
    });

    // Send appropriate email based on status
    try {
      if (status === "APPROVED") {
        await sendSellerApprovalEmail(updatedSeller.email, {
          name: updatedSeller.name,
          email: updatedSeller.email,
        });
      } else if (status === "REJECTED") {
        await sendSellerRejectionEmail(updatedSeller.email, updatedSeller.name);
      }
    } catch (emailError) {
      console.error("Failed to send seller status email:", emailError);
      // Don't fail the status update if email fails
    }

    return NextResponse.json({
      success: true,
      seller: updatedSeller,
    });
  } catch (error) {
    console.error("Error updating seller status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
