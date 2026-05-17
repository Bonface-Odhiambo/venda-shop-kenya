import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { autoAssignDelivery } from "@/lib/auto-assign-delivery";
import { sendOrderConfirmationEmail, sendSellerOrderNotificationEmail } from "@/lib/email-service";
import { rateLimit, RateLimits } from "@/lib/rate-limit";
import { addJob } from "@/lib/queue";

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().positive(),
    price: z.number().positive(),
    name: z.string(),
  })),
  subtotal: z.number().positive(),
  transportCost: z.number().nonnegative(),
  total: z.number().positive(),
  deliveryInfo: z.object({
    fullName: z.string().min(1),
    phone: z.string().min(1),
    address: z.string().min(1),
    city: z.string().min(1),
    postalCode: z.string().optional(),
  }),
  paymentMethod: z.enum(["mpesa", "card"]),
  mpesaPhone: z.string().optional(),
  checkoutRequestId: z.string().optional(),
  paystackReference: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // Rate limit order creation (10 per minute per user)
    const identifier = `order:${session.user.id}`;
    const rateLimitResult = await rateLimit(identifier, RateLimits.checkout);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { success: false, message: "Too many orders. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    
    // Validate request body
    const validation = createOrderSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order data",
          errors: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { items, subtotal, transportCost, total, deliveryInfo, paymentMethod, mpesaPhone, checkoutRequestId, paystackReference } = validation.data;

    // Create order in database
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const paymentDescription = paymentMethod === "mpesa" 
      ? `Payment via M-Pesa (${mpesaPhone})`
      : `Payment via Card (Paystack)`;

    const paymentRef = paymentMethod === "mpesa" ? checkoutRequestId : paystackReference;
    
    // For card payments, transaction status starts as PENDING until payment is completed
    const transactionStatus = paymentMethod === "card" && !paystackReference ? "PENDING" : "SUCCESS";

    const order = await prisma.order.create({
      data: {
        id: orderId,
        userId: session.user.id,
        status: "PENDING",
        type: "RETAIL",
        createdAt: new Date(),
        updatedAt: new Date(),
        deliveryAddress: `${deliveryInfo.address}, ${deliveryInfo.city}${deliveryInfo.postalCode ? ', ' + deliveryInfo.postalCode : ''}`,
        deliveryPhone: deliveryInfo.phone,
        deliveryStatus: "PENDING",
        transportCost: transportCost,
        items: {
          create: items.map((item) => ({
            id: `ITEM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            productId: item.productId,
            quantity: item.quantity,
            pricePerOne: item.price,
          })),
        },
        transaction: {
          create: {
            id: transactionId,
            amount: total,
            status: transactionStatus,
            paymentMethod: paymentMethod === "mpesa" ? "MPESA" : "CARD",
            paymentRef: paymentRef,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
        history: {
          create: {
            title: "Order Placed",
            description: paymentMethod === "card" && !paystackReference
              ? `Order created. Awaiting payment confirmation. Delivery to: ${deliveryInfo.address}, ${deliveryInfo.city}`
              : `Order placed successfully. ${paymentDescription}. Delivery to: ${deliveryInfo.address}, ${deliveryInfo.city}`,
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        transaction: true,
      },
    });

    // Automatically assign delivery person
    await autoAssignDelivery(order.id);

    // Queue order confirmation email (non-blocking)
    // Note: Email sending is now queued for faster response
    try {
      await sendOrderConfirmationEmail(session.user.email, {
        orderId: order.id,
        customerName: session.user.name || "Customer",
        items: items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        subtotal,
        transportCost,
        total,
        deliveryAddress: order.deliveryAddress || "",
        deliveryPhone: order.deliveryPhone || "",
      });
    } catch (emailError) {
      console.error("Failed to send order confirmation email:", emailError);
      // Don't fail the order creation if email fails
    }

    // Send seller order notifications (grouped by seller)
    try {
      // Group items by seller
      const sellerGroups = new Map<string, typeof items>();
      for (const item of items) {
        const product = await prisma.product.findUnique({
          where: { id: item.productId },
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        });

        if (product?.seller) {
          const sellerId = product.seller.id;
          if (!sellerGroups.has(sellerId)) {
            sellerGroups.set(sellerId, []);
          }
          sellerGroups.get(sellerId)!.push(item);
        }
      }

      // Send email to each seller
      for (const [sellerId, sellerItems] of sellerGroups) {
        const seller = await prisma.user.findUnique({
          where: { id: sellerId },
          select: { name: true, email: true },
        });

        if (seller) {
          const sellerSubtotal = sellerItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          );

          await sendSellerOrderNotificationEmail(seller.email, {
            orderId: order.id,
            sellerName: seller.name,
            customerName: session.user.name || "Customer",
            items: sellerItems.map((item) => ({
              name: item.name,
              quantity: item.quantity,
              price: item.price,
            })),
            subtotal: sellerSubtotal,
            transportCost: transportCost,
            total: sellerSubtotal + transportCost,
            deliveryAddress: order.deliveryAddress || "",
            deliveryPhone: order.deliveryPhone || "",
            paymentMethod: paymentMethod,
          });
        }
      }
    } catch (emailError) {
      console.error("Failed to send seller notification emails:", emailError);
      // Don't fail the order creation if email fails
    }

    console.log("Order created:", {
      orderId,
      userId: session.user.id,
      total,
      itemCount: items.length,
    });

    return NextResponse.json({
      success: true,
      message: "Order created successfully",
      orderId: order.id,
      order,
    });
  } catch (error) {
    console.error("Create Order API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to create order",
      },
      { status: 500 }
    );
  }
}
