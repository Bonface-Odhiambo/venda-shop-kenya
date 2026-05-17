import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { calculatePlatformEarnings } from "@/lib/financial-calculations";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required" },
        { status: 400 }
      );
    }

    // Update order status to completed
    const order = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "COMPLETED",
        updatedAt: new Date(),
      },
    });

    // Calculate platform earnings for this order
    try {
      await calculatePlatformEarnings(orderId);
    } catch (error) {
      console.error("Failed to calculate platform earnings:", error);
      // Don't fail the order completion if earnings calculation fails
    }

    return NextResponse.json({
      success: true,
      message: "Order marked as completed",
      data: order,
    });
  } catch (error) {
    console.error("Complete order error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to complete order" },
      { status: 500 }
    );
  }
}
