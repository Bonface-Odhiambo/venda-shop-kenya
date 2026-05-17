import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { sendOrderStatusUpdateEmail } from "@/lib/email-service";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "DELIVERY_PERSON") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "Missing orderId or status" },
        { status: 400 }
      );
    }

    // Verify the order is assigned to this delivery person
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order || order.deliveryPersonId !== session.user.id) {
      return NextResponse.json(
        { error: "Order not found or not assigned to you" },
        { status: 404 }
      );
    }

    // Update the delivery status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryStatus: status,
        ...(status === "DELIVERED" && { status: "COMPLETED" }),
      },
    });

    // Create history entry
    await prisma.orderHistoryItem.create({
      data: {
        orderId,
        title: `Delivery Status Updated`,
        description: `Status changed to ${status}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Send status update email to customer
    try {
      const statusTitles: Record<string, string> = {
        ASSIGNED: "Your order has been assigned to a delivery partner",
        PICKED_UP: "Your order has been picked up",
        IN_TRANSIT: "Your order is on the way",
        DELIVERED: "Your order has been delivered",
        FAILED: "Delivery attempt failed",
      };

      const statusDescriptions: Record<string, string> = {
        ASSIGNED: "A delivery partner has been assigned to deliver your order. They will pick it up soon.",
        PICKED_UP: "Your order has been picked up and is being prepared for delivery.",
        IN_TRANSIT: "Your order is on the way to you. You should receive it shortly.",
        DELIVERED: "Your order has been successfully delivered. Thank you for shopping with us!",
        FAILED: "There was an issue with the delivery. Our team will contact you shortly.",
      };

      await sendOrderStatusUpdateEmail(order.user?.email || "", {
        orderId: orderId,
        customerName: order.user?.name || "Customer",
        status: status,
        title: statusTitles[status] || "Order Status Updated",
        description: statusDescriptions[status] || `Your order status has been updated to ${status}`,
      });
    } catch (emailError) {
      console.error("Failed to send order status update email:", emailError);
      // Don't fail the status update if email fails
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating delivery status:", error);
    return NextResponse.json(
      { error: "Failed to update delivery status" },
      { status: 500 }
    );
  }
}
