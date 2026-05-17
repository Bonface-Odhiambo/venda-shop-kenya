import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await params;
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: session.user.id, // Ensure user can only see their own orders
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
                seller: {
                  select: {
                    name: true,
                    storeName: true,
                  },
                },
              },
            },
          },
        },
        history: {
          orderBy: {
            createdAt: "desc",
          },
        },
        transaction: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // Transform the data to match the expected format
    const transformedOrder = {
      id: order.id,
      date: order.createdAt.toISOString(),
      status: order.status.toLowerCase(),
      total: order.transaction?.amount || 0,
      type: order.type.toLowerCase(),
      items: order.items.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        image: item.product.images[0]?.url || "/venda-logo.png",
        price: item.pricePerOne,
        quantity: item.quantity,
        seller: {
          name: item.product.seller?.name || "Unknown Seller",
          storeName: item.product.seller?.storeName || undefined,
        },
      })),
      history: order.history.map((historyItem) => ({
        title: historyItem.title,
        description: historyItem.description,
        createdAt: historyItem.createdAt.toISOString(),
      })),
      transaction: order.transaction
        ? {
            status: order.transaction.status.toLowerCase(),
            amount: order.transaction.amount,
          }
        : null,
    };

    return NextResponse.json(transformedOrder);
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
