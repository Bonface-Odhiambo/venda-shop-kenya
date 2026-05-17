import { NextRequest, NextResponse } from "next/server";
import { mpesaService } from "@/lib/mpesa";
import { z } from "zod";

const querySchema = z.object({
  checkoutRequestId: z.string().min(1, "Checkout Request ID is required"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validation = querySchema.safeParse(body);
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

    const { checkoutRequestId } = validation.data;

    // Query STK Push status
    const response = await mpesaService.stkQuery(checkoutRequestId);

    // ResultCode 0 means payment was successful
    // ResultCode 1032 means payment was cancelled by user
    // ResultCode 1037 means timeout (user didn't enter PIN)
    const resultCodeMessages: Record<string, string> = {
      "0": "Payment completed successfully",
      "1032": "Payment cancelled by user",
      "1037": "Payment timeout - user didn't enter PIN",
      "1": "Insufficient funds",
      "2001": "Invalid initiator information",
    };

    const isSuccess = response.ResultCode === "0";
    const message = resultCodeMessages[response.ResultCode] || response.ResultDesc;

    return NextResponse.json({
      success: isSuccess,
      message,
      data: {
        merchantRequestId: response.MerchantRequestID,
        checkoutRequestId: response.CheckoutRequestID,
        resultCode: response.ResultCode,
        resultDesc: response.ResultDesc,
      },
    });
  } catch (error) {
    console.error("STK Query API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to query payment status",
      },
      { status: 500 }
    );
  }
}
