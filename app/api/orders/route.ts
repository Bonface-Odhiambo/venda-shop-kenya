import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export async function GET(request: NextRequest) {
  try {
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

    const orders = await prisma.order.findMany({
      where: {
        userId: session.user.id,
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
      orderBy: {
        createdAt: "desc",
      },
    });

    // Transform the data to match the expected format
    const transformedOrders = orders.map((order) => ({
      id: order.id,
      date: order.createdAt.toISOString().split('T')[0],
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
      transaction: order.transaction ? {
        status: order.transaction.status.toLowerCase(),
        amount: order.transaction.amount,
      } : null,
    }));

    return NextResponse.json(transformedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}