import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * M-Pesa STK Push Callback
 * This endpoint receives payment confirmation from Safaricom
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    console.log("M-Pesa Callback Received:", JSON.stringify(body, null, 2));

    const { Body } = body;
    const { stkCallback } = Body || {};

    if (!stkCallback) {
      console.error("Invalid callback structure");
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid callback" });
    }

    const {
      MerchantRequestID,
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = stkCallback;

    if (ResultCode === 0) {
      // Extract payment details from CallbackMetadata
      const metadata = CallbackMetadata?.Item || [];
      const paymentDetails: Record<string, string | number> = {};
      metadata.forEach((item: { Name: string; Value: string | number }) => {
        paymentDetails[item.Name] = item.Value;
      });

      const mpesaReceiptNumber = String(paymentDetails.MpesaReceiptNumber ?? "");

      console.log("Payment Successful:", {
        MerchantRequestID,
        CheckoutRequestID,
        Amount: paymentDetails.Amount,
        MpesaReceiptNumber: mpesaReceiptNumber,
        TransactionDate: paymentDetails.TransactionDate,
        PhoneNumber: paymentDetails.PhoneNumber,
      });

      try {
        // Transaction stores the CheckoutRequestID in paymentRef
        const transaction = await prisma.transaction.findFirst({
          where: { paymentRef: CheckoutRequestID },
        });

        if (transaction) {
          await prisma.$transaction([
            prisma.transaction.update({
              where: { id: transaction.id },
              data: {
                status: "SUCCESS",
                // Store the M-Pesa receipt number in paymentRef (overwrite CheckoutRequestID with final ref)
                paymentRef: mpesaReceiptNumber || CheckoutRequestID,
                updatedAt: new Date(),
              },
            }),
            prisma.order.update({
              where: { id: transaction.orderId },
              data: {
                status: "PAID",
                updatedAt: new Date(),
              },
            }),
          ]);
          console.log("✅ Order marked PAID, receipt:", mpesaReceiptNumber);
        } else {
          console.warn("⚠️ No transaction found for CheckoutRequestID:", CheckoutRequestID);
        }
      } catch (dbError) {
        console.error("❌ Failed to update order after M-Pesa callback:", dbError);
        // Return success to Safaricom regardless — avoid infinite retries
      }
    } else {
      console.log("Payment Failed:", { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc });

      try {
        const transaction = await prisma.transaction.findFirst({
          where: { paymentRef: CheckoutRequestID },
        });

        if (transaction) {
          await prisma.$transaction([
            prisma.transaction.update({
              where: { id: transaction.id },
              data: { status: "FAILED", updatedAt: new Date() },
            }),
            prisma.order.update({
              where: { id: transaction.orderId },
              data: { status: "CANCELLED", updatedAt: new Date() },
            }),
          ]);
          console.log("✅ Order marked CANCELLED for:", CheckoutRequestID);
        }
      } catch (dbError) {
        console.error("❌ Failed to update order after failed M-Pesa callback:", dbError);
      }
    }

    // Always acknowledge receipt to Safaricom
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Success" });
  } catch (error) {
    console.error("M-Pesa Callback Error:", error);
    return NextResponse.json(
      { ResultCode: 1, ResultDesc: "Failed to process callback" },
      { status: 500 }
    );
  }
}
