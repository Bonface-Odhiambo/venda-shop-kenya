import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const trackSchema = z.object({
  adId: z.string(),
  type: z.enum(["view", "click"]),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adId, type } = trackSchema.parse(body);

    if (type === "view") {
      await prisma.advertisement.update({
        where: { id: adId },
        data: {
          viewCount: {
            increment: 1,
          },
        },
      });
    } else if (type === "click") {
      await prisma.advertisement.update({
        where: { id: adId },
        data: {
          clickCount: {
            increment: 1,
          },
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error tracking ad:", error);
    return NextResponse.json(
      { success: false, error: "Failed to track ad" },
      { status: 500 }
    );
  }
}
