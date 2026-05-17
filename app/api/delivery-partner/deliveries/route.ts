import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || session.user.role !== "DELIVERY_PERSON") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const deliveries = await prisma.order.findMany({
      where: {
        deliveryPersonId: session.user.id,
        deliveryStatus: {
          in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                images: {
                  select: {
                    url: true,
                  },
                  take: 1,
                },
                seller: {
                  select: {
                    id: true,
                    name: true,
                    phoneNumber: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            phoneNumber: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(deliveries);
  } catch (error) {
    console.error("Error fetching deliveries:", error);
    return NextResponse.json(
      { error: "Failed to fetch deliveries" },
      { status: 500 }
    );
  }
}
