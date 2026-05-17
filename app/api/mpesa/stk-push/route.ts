import { NextRequest, NextResponse } from "next/server";
import { mpesaService } from "@/lib/mpesa";
import { z } from "zod";

const stkPushSchema = z.object({
  phoneNumber: z.string().min(10, "Phone number is required"),
  amount: z.number().positive("Amount must be positive"),
  accountReference: z.string().min(1, "Account reference is required"),
  transactionDesc: z.string().min(1, "Transaction description is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = stkPushSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { phoneNumber, amount, accountReference, transactionDesc } = validation.data;

    // Initiate STK Push
    const response = await mpesaService.stkPush({
      phoneNumber,
      amount,
      accountReference,
      transactionDesc,
    });

    console.log("STK Push Response from M-Pesa:", response);

    // Check if STK Push was successful
    if (response.ResponseCode === "0") {
      return NextResponse.json({
        success: true,
        message: response.CustomerMessage,
        data: {
          merchantRequestId: response.MerchantRequestID,
          checkoutRequestId: response.CheckoutRequestID,
        },
      });
    } else {
      console.error("STK Push failed with ResponseCode:", response.ResponseCode, "Description:", response.ResponseDescription);
      return NextResponse.json(
        {
          success: false,
          message: response.ResponseDescription || "STK Push failed",
          responseCode: response.ResponseCode,
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("STK Push API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to initiate payment",
      },
      { status: 500 }
    );
  }
}
