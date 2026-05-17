import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { env } from "@/env";
import { prisma } from "@/lib/prisma"; // Adjust path to your Prisma client

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    
    // Verify webhook signature
    const hash = crypto
      .createHmac("sha512", env.PAYSTACK_SECRET_KEY)
      .update(body)
      .digest("hex");

    const signature = req.headers.get("x-paystack-signature");

    if (hash !== signature) {
      console.error("Invalid webhook signature");
      return NextResponse.json(
        { success: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    const event = JSON.parse(body);
    console.log("Webhook event received:", event.event);

    // Handle successful payment
    if (event.event === "charge.success") {
      const { 
        reference, 
        amount, 
        customer, 
        metadata, 
        paid_at,
        channel 
      } = event.data;
      
      console.log("Payment successful:", {
        reference,
        amount: amount / 100,
        email: customer.email,
      });

      // Update database in a transaction
      await prisma.$transaction(async (tx) => {
        // 1. Find and update Transaction record by paymentRef
        const transaction = await tx.transaction.findFirst({
          where: { 
            paymentRef: reference 
          },
          include: {
            order: true
          }
        });

        if (!transaction) {
          throw new Error(`Transaction with reference ${reference} not found`);
        }

        await tx.transaction.update({
          where: { id: transaction.id },
          data: {
            status: "SUCCESS",
            updatedAt: new Date(),
          },
        });

        // 2. Update Order status
        await tx.order.update({
          where: { id: transaction.orderId },
          data: {
            status: "PENDING", // or keep it as is, based on your workflow
            updatedAt: new Date(),
          },
        });

        // 3. Add order history entry
        await tx.orderHistoryItem.create({
          data: {
            title: "Payment Confirmed",
            description: `Payment of KES ${amount / 100} confirmed via ${channel}. Reference: ${reference}`,
            orderId: transaction.orderId,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        });

        // 4. Optional: Calculate and create platform earnings
        const order = await tx.order.findUnique({
          where: { id: transaction.orderId },
          include: {
            items: {
              include: {
                product: true
              }
            }
          }
        });

        if (order) {
          const totalAmount = order.items.reduce((sum, item) => {
            return sum + (item.pricePerOne * item.quantity);
          }, 0);

          const salesCommissionRate = 7.0; // Get from GlobalSettings if needed
          const deliveryCommissionRate = 7.0;
          
          const salesCommission = (totalAmount * salesCommissionRate) / 100;
          const deliveryCommission = (order.transportCost * deliveryCommissionRate) / 100;
          const totalEarnings = salesCommission + deliveryCommission;
          const sellerAmount = totalAmount - salesCommission;
          const deliveryPersonAmount = order.transportCost - deliveryCommission;

          // Get current week and quarter
          const now = new Date();
          const weekNumber = getWeekNumber(now);
          const quarter = Math.floor(now.getMonth() / 3) + 1;

          await tx.platformEarnings.create({
            data: {
              orderId: order.id,
              salesCommission,
              salesCommissionRate,
              deliveryCommission,
              deliveryCommissionRate,
              totalEarnings,
              sellerAmount,
              deliveryPersonAmount,
              weekNumber,
              year: now.getFullYear(),
              quarter,
            },
          });
        }
      });

      console.log("Database updated successfully for reference:", reference);
    }

    // Handle failed payment
    if (event.event === "charge.failed") {
      const { reference } = event.data;
      
      await prisma.$transaction(async (tx) => {
        const transaction = await tx.transaction.findFirst({
          where: { 
            paymentRef: reference 
          },
          include: {
            order: true
          }
        });

        if (!transaction) {
          throw new Error(`Transaction with reference ${reference} not found`);
        }

        await tx.transaction.update({
          where: { id: transaction.id },
          data: {
            status: "FAILED",
            updatedAt: new Date(),
          },
        });

        // Add order history entry
        await tx.orderHistoryItem.create({
          data: {
            title: "Payment Failed",
            description: `Payment attempt failed. Reference: ${reference}`,
            orderId: transaction.orderId,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        });
      });

      console.log("Payment failed and recorded:", reference);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { success: false, message: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

// Helper function to get ISO week number
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}