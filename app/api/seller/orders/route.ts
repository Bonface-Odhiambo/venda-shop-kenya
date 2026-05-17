import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "SELLER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get all orders that contain products from this seller
    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              sellerId: session.user.id,
            },
          },
        },
      },
      include: {
        items: {
          where: {
            product: {
              sellerId: session.user.id,
            },
          },
          include: {
            product: {
              select: {
                name: true,
                images: true,
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            // Buyer contact info (email, phone) is hidden from sellers for privacy
            // Only delivery persons can see buyer contact for delivery coordination
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Error fetching seller orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
