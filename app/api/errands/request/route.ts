import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { mpesaService } from "@/lib/mpesa";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { phoneNumber, deliveryLocation, shoppingList, additionalNotes } = body;

    if (!phoneNumber || !deliveryLocation || !shoppingList) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create errands request in database
    const errandsRequest = await prisma.errandsRequest.create({
      data: {
        userId: session.user.id,
        phoneNumber,
        deliveryLocation,
        shoppingList,
        additionalNotes: additionalNotes || null,
        serviceFee: 200, // Fixed fee of KSh 200
        status: "PENDING_PAYMENT",
      },
    });

    // Initiate MPESA STK Push for KSh 200
    const mpesaResponse = await mpesaService.stkPush({
      phoneNumber,
      amount: 200,
      accountReference: `ERRANDS-${errandsRequest.id}`,
      transactionDesc: "Venda Shop Errands Service Fee",
    });

    if (mpesaResponse.ResponseCode !== "0") {
      // Update request status to failed
      await prisma.errandsRequest.update({
        where: { id: errandsRequest.id },
        data: { status: "PAYMENT_FAILED" },
      });

      return NextResponse.json(
        { error: "Failed to initiate payment. Please try again." },
        { status: 500 }
      );
    }

    // Update request with MPESA checkout request ID
    await prisma.errandsRequest.update({
      where: { id: errandsRequest.id },
      data: {
        mpesaCheckoutRequestId: mpesaResponse.CheckoutRequestID,
      },
    });

    return NextResponse.json({
      success: true,
      requestId: errandsRequest.id,
      message: "Payment initiated. Check your phone for MPESA prompt.",
    });
  } catch (error) {
    console.error("Error creating errands request:", error);
    return NextResponse.json(
      { error: "Failed to create errands request" },
      { status: 500 }
    );
  }
}
