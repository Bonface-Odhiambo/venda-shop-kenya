import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth-server";
import { sendOrderStatusUpdateEmail } from "@/lib/email-service";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    // Check admin authentication
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized. Admin access required." },
        { status: 403 }
      );
    }

    const { orderId } = await params;
    const { paymentReference, notes } = await req.json();

    // Fetch order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    if (order.status !== "PENDING_PAYMENT") {
      return NextResponse.json(
        { error: `Order status is ${order.status}, not PENDING_PAYMENT` },
        { status: 400 }
      );
    }

    // Update order status to PAID
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: "PAID",
        updatedAt: new Date(),
        history: {
          create: {
            id: crypto.randomUUID(),
            title: "Payment Confirmed",
            description: `Payment confirmed by admin. Reference: ${paymentReference || "N/A"}. ${notes ? `Notes: ${notes}` : ""}`,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      },
    });

    // Update transaction if exists
    const transaction = await prisma.transaction.findFirst({
      where: { orderId },
    });

    if (transaction) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: "SUCCESS",
          paymentRef: paymentReference || transaction.paymentRef,
          updatedAt: new Date(),
        },
      });
    }

    // Send status update email to customer
    try {
      if (order.user?.email) {
        await sendOrderStatusUpdateEmail(order.user.email, {
          orderId: updatedOrder.id,
          customerName: order.user.name ?? "Customer",
          status: "PAID",
          title: "Payment Confirmed",
          description: `Your payment for order ${updatedOrder.id} has been confirmed.`,
        });
      }
    } catch (emailError) {
      console.error("Failed to send payment confirmation email:", emailError);
      // Non-fatal — order is confirmed regardless
    }

    return NextResponse.json({
      success: true,
      message: "Payment confirmed successfully",
      order: {
        id: updatedOrder.id,
        status: updatedOrder.status,
        invoiceNumber: updatedOrder.invoiceNumber,
      },
    });
  } catch (error: any) {
    console.error("Error confirming payment:", error);
    return NextResponse.json(
      { error: error.message || "Failed to confirm payment" },
      { status: 500 }
    );
  }
}
