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

    const [activeDeliveries, totalDeliveries, todayDeliveries] = await Promise.all([
      // Active deliveries
      prisma.order.count({
        where: {
          deliveryPersonId: session.user.id,
          deliveryStatus: {
            in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
          },
        },
      }),
      // Total completed deliveries
      prisma.order.count({
        where: {
          deliveryPersonId: session.user.id,
          deliveryStatus: "DELIVERED",
        },
      }),
      // Today's deliveries
      prisma.order.count({
        where: {
          deliveryPersonId: session.user.id,
          deliveryStatus: "DELIVERED",
          updatedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    return NextResponse.json({
      activeDeliveries,
      totalDeliveries,
      todayDeliveries,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
