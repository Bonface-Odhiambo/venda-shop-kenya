import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import jsPDF from "jspdf";

import { formatCurrency } from "@/lib/formatters";



export async function GET(

  request: NextRequest,

  { params }: { params: Promise<{ orderId: string }> } // Changed: params is now a Promise

) {

  try {

    const { orderId } = await params; // Changed: await the params



    // Fetch order details

    const order = await prisma.order.findUnique({

      where: { id: orderId },

      include: {

        items: {

          include: {

            product: true,

          },

        },

        user: true,

        transaction: true,

      },

    });



    if (!order) {

      return NextResponse.json(

        { success: false, message: "Order not found" },

        { status: 404 }

      );

    }



    // Create PDF

    const pdf = new jsPDF();

    const pageWidth = pdf.internal.pageSize.getWidth();

    const pageHeight = pdf.internal.pageSize.getHeight();

    let yPosition = 20;



    // Header with logo area

    pdf.setFontSize(24);

    pdf.setTextColor(0, 0, 0);

    pdf.text("VENDA SHOP", 20, yPosition);

    yPosition += 15;



    pdf.setFontSize(10);

    pdf.setTextColor(100, 100, 100);

    pdf.text("Invoice", 20, yPosition);

    yPosition += 10;



    // Invoice details

    pdf.setFontSize(9);

    pdf.setTextColor(0, 0, 0);

    pdf.text(`Invoice #: ${order.id}`, 20, yPosition);

    yPosition += 6;

    pdf.text(

      `Date: ${new Date(order.createdAt).toLocaleDateString()}`,

      20,

      yPosition

    );

    yPosition += 10;



    // Customer details

    pdf.setFontSize(10);

    pdf.setTextColor(0, 0, 0);

    pdf.text("Bill To:", 20, yPosition);

    yPosition += 6;

    pdf.setFontSize(9);

    pdf.text(`Name: ${order.user.name}`, 20, yPosition);

    yPosition += 5;

    pdf.text(`Email: ${order.user.email}`, 20, yPosition);

    yPosition += 5;

    pdf.text(`Phone: ${order.deliveryPhone}`, 20, yPosition);

    yPosition += 5;

    pdf.text(`Address: ${order.deliveryAddress}`, 20, yPosition);

    yPosition += 15;



    // Items table header

    const tableStartY = yPosition;

    pdf.setFontSize(9);

    pdf.setTextColor(255, 255, 255);

    pdf.setFillColor(41, 128, 185);

    pdf.rect(20, tableStartY, pageWidth - 40, 7, "F");

    pdf.text("Item", 25, tableStartY + 5);

    pdf.text("Qty", 120, tableStartY + 5);

    pdf.text("Unit Price", 145, tableStartY + 5);

    pdf.text("Total", 185, tableStartY + 5);



    yPosition = tableStartY + 12;

    pdf.setTextColor(0, 0, 0);



    // Items

    let subtotal = 0;

    order.items.forEach((item) => {

      const itemTotal = item.pricePerOne * item.quantity;

      subtotal += itemTotal;



      const itemName = item.product.name;

      const lines = pdf.splitTextToSize(itemName, 90);

      

      pdf.text(lines, 25, yPosition);

      pdf.text(item.quantity.toString(), 120, yPosition);

      pdf.text(formatCurrency(item.pricePerOne), 145, yPosition);

      pdf.text(formatCurrency(itemTotal), 185, yPosition);



      yPosition += lines.length * 5 + 3;

    });



    yPosition += 5;



    // Totals section

    pdf.setDrawColor(200, 200, 200);

    pdf.line(20, yPosition, pageWidth - 20, yPosition);

    yPosition += 7;



    pdf.setFontSize(9);

    pdf.text("Subtotal:", 145, yPosition);

    pdf.text(formatCurrency(subtotal), 185, yPosition);

    yPosition += 6;



    pdf.text("Transport:", 145, yPosition);

    pdf.text(formatCurrency(order.transportCost || 0), 185, yPosition);

    yPosition += 8;



    pdf.setFontSize(10);

    pdf.setTextColor(41, 128, 185);

    pdf.text("Total:", 145, yPosition);

    pdf.text(formatCurrency(order.transaction?.amount || 0), 185, yPosition);



    yPosition += 15;

    pdf.setTextColor(0, 0, 0);

    pdf.setFontSize(8);

    pdf.text("Thank you for your purchase!", 20, yPosition);



    // Return PDF as blob

    const pdfBlob = pdf.output("blob");

    return new NextResponse(pdfBlob, {

      headers: {

        "Content-Type": "application/pdf",

        "Content-Disposition": `attachment; filename="invoice-${orderId}.pdf"`,

      },

    });

  } catch (error) {

    console.error("Invoice generation error:", error);

    return NextResponse.json(

      {

        success: false,

        message: error instanceof Error ? error.message : "Failed to generate invoice",

      },

      { status: 500 }

    );

  }

}