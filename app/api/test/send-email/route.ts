import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email-service";
import { orderConfirmationHtml, sellerApprovalHtml, deliveryAssignmentHtml } from "@/lib/emailTemplates";

/**
 * Test endpoint to verify email sending functionality
 * POST /api/test/send-email
 * 
 * Body:
 * {
 *   "type": "order" | "seller" | "delivery" | "custom",
 *   "email": "test@example.com",
 *   "data": { ... }
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, email, data } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    switch (type) {
      case "order":
        await sendEmail({
          to: email,
          subject: "Test Order Confirmation",
          html: orderConfirmationHtml({
            orderId: "ORD-TEST-12345",
            customerName: "Test Customer",
            items: [
              { name: "Test Product 1", quantity: 2, price: 5000 },
              { name: "Test Product 2", quantity: 1, price: 3000 },
            ],
            subtotal: 13000,
            transportCost: 500,
            total: 13500,
            deliveryAddress: "123 Test Street, Test City",
            deliveryPhone: "+254712345678",
          }),
        });
        break;

      case "seller":
        await sendEmail({
          to: email,
          subject: "Test Seller Approval",
          html: sellerApprovalHtml({
            name: "Test Seller",
            email: email,
          }),
        });
        break;

      case "delivery":
        await sendEmail({
          to: email,
          subject: "Test Delivery Assignment",
          html: deliveryAssignmentHtml({
            deliveryPersonName: "Test Delivery Person",
            orderId: "ORD-TEST-12345",
            customerName: "Test Customer",
            deliveryAddress: "123 Test Street, Test City",
            deliveryPhone: "+254712345678",
            itemCount: 2,
          }),
        });
        break;

      case "custom":
        await sendEmail({
          to: email,
          subject: data?.subject || "Test Email",
          html: data?.html || "<p>This is a test email</p>",
        });
        break;

      default:
        return NextResponse.json(
          { error: "Invalid email type. Use: order, seller, delivery, or custom" },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `Test ${type} email sent to ${email}`,
    });
  } catch (error) {
    console.error("Test email error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send test email" },
      { status: 500 }
    );
  }
}
