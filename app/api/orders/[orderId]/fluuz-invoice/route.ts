import { NextRequest, NextResponse } from "next/server";
import { createInvoiceForOrder, generateInvoiceHTML } from "@/lib/invoice-service";
import { fluuzInvoiceEmailHtml } from "@/lib/emailTemplates";
import { resend } from "@/lib/resend";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const { currency = "KES" } = await req.json();

    // Validate currency
    if (!["EUR", "USD", "KES"].includes(currency)) {
      return NextResponse.json(
        { error: "Invalid currency. Supported: EUR, USD, KES" },
        { status: 400 }
      );
    }

    // Create invoice
    const invoiceData = await createInvoiceForOrder(orderId, currency as "EUR" | "USD" | "KES");
    
    // Generate invoice HTML
    const invoiceHtml = generateInvoiceHTML(invoiceData);

    // Send email with invoice
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
      to: [invoiceData.customerEmail],
      subject: `Invoice ${invoiceData.invoiceNumber} – Payment via Fluuz`,
      html: fluuzInvoiceEmailHtml(
        invoiceData.invoiceNumber,
        invoiceData.customerName,
        invoiceData.total.toFixed(2),
        invoiceData.currency,
        invoiceData.paymentDeadline.toLocaleDateString(),
        invoiceHtml
      ),
      attachments: [
        {
          filename: `invoice-${invoiceData.invoiceNumber}.html`,
          content: Buffer.from(invoiceHtml).toString("base64"),
        },
      ],
    });

    return NextResponse.json({
      success: true,
      invoiceNumber: invoiceData.invoiceNumber,
      paymentDeadline: invoiceData.paymentDeadline,
      total: invoiceData.total,
      currency: invoiceData.currency,
      message: "Invoice sent successfully",
    });
  } catch (error: any) {
    console.error("Error creating Fluuz invoice:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create invoice" },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve invoice details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        invoiceNumber: true,
        invoiceUrl: true,
        paymentDeadline: true,
        status: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    if (!order.invoiceNumber) {
      return NextResponse.json(
        { error: "No invoice generated for this order" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      invoiceNumber: order.invoiceNumber,
      invoiceUrl: order.invoiceUrl,
      paymentDeadline: order.paymentDeadline,
      status: order.status,
    });
  } catch (error: any) {
    console.error("Error fetching invoice:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch invoice" },
      { status: 500 }
    );
  }
}
