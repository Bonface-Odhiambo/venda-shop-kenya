import { NextRequest, NextResponse } from "next/server";
import { env } from "@/env";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, amount, metadata } = body;

    if (!email || !amount) {
      return NextResponse.json(
        { success: false, message: "Email and amount are required" },
        { status: 400 }
      );
    }

    // Validate that orderId exists in metadata
    if (!metadata?.orderId) {
      return NextResponse.json(
        { success: false, message: "Order ID is required in metadata" },
        { status: 400 }
      );
    }

    // Verify the order exists and hasn't been paid yet
    const order = await prisma.order.findUnique({
      where: { id: metadata.orderId },
      include: {
        transaction: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    // Check if order already has a successful transaction
    if (order.transaction?.status === "SUCCESS") {
      return NextResponse.json(
        { success: false, message: "Order has already been paid" },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100),
        currency: "KES",
        metadata: metadata || {},
        channels: ["card", "mobile_money"], // Enable both card and M-Pesa
      }),
    });

    const data = await response.json();

    if (data.status) {
      // Create or update Transaction record in database
      await prisma.transaction.upsert({
        where: { 
          orderId: metadata.orderId 
        },
        update: {
          paymentRef: data.data.reference,
          amount,
          status: "FAILED", // Will be updated to SUCCESS by webhook
          updatedAt: new Date(),
        },
        create: {
          id: data.data.reference, // Use Paystack reference as transaction ID
          orderId: metadata.orderId,
          amount,
          status: "FAILED", // Will be updated to SUCCESS by webhook
          paymentMethod: "CARD", // Default, webhook will update based on channel
          paymentRef: data.data.reference,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Add order history entry
      await prisma.orderHistoryItem.create({
        data: {
          title: "Payment Initiated",
          description: `Payment of KES ${amount} initiated. Reference: ${data.data.reference}`,
          orderId: metadata.orderId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        data: {
          authorizationUrl: data.data.authorization_url,
          accessCode: data.data.access_code,
          reference: data.data.reference,
          publicKey: env.PAYSTACK_PUBLIC_KEY, // Send public key to frontend
        },
      });
    } else {
      return NextResponse.json(
        { success: false, message: data.message || "Failed to initialize payment" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Paystack initialization error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}