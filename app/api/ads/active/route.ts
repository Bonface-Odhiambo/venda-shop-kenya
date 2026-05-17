import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const placement = searchParams.get("placement");

    const now = new Date();

    // Build where clause
    const where: any = {
      status: "ACTIVE",
      OR: [
        // No date restrictions
        {
          AND: [
            { startDate: null },
            { endDate: null },
          ],
        },
        // Only start date, must be started
        {
          AND: [
            { startDate: { lte: now } },
            { endDate: null },
          ],
        },
        // Only end date, must not be ended
        {
          AND: [
            { startDate: null },
            { endDate: { gte: now } },
          ],
        },
        // Both dates, must be within range
        {
          AND: [
            { startDate: { lte: now } },
            { endDate: { gte: now } },
          ],
        },
      ],
    };

    // Filter by placement if provided
    if (placement) {
      where.placement = placement;
    }

    const ads = await prisma.advertisement.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        imageUrl: true,
        linkUrl: true,
        placement: true,
        priority: true,
      },
      orderBy: [
        { priority: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      ads,
    });
  } catch (error) {
    console.error("Error fetching active ads:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ads" },
      { status: 500 }
    );
  }
}
