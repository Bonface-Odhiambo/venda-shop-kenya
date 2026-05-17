import { NextRequest, NextResponse } from "next/server";
import { env } from "@/env";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const reference = searchParams.get("reference");

    if (!reference) {
      return NextResponse.json(
        { success: false, message: "Reference is required" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const data = await response.json();

    if (data.status && data.data.status === "success") {
      return NextResponse.json({
        success: true,
        data: {
          reference: data.data.reference,
          amount: data.data.amount / 100,
          currency: data.data.currency,
          status: data.data.status,
          paidAt: data.data.paid_at,
          channel: data.data.channel,
          metadata: data.data.metadata,
          customer: {
            email: data.data.customer.email,
          },
        },
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          message: data.message || "Payment verification failed",
          status: data.data?.status 
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Paystack verification error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
