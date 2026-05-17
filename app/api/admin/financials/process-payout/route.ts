import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { payoutId, status, paymentRef, notes } = body;

    if (!payoutId || !status) {
      return NextResponse.json(
        { success: false, message: "Payout ID and status are required" },
        { status: 400 }
      );
    }

    const payout = await prisma.weeklyPayout.update({
      where: { id: payoutId },
      data: {
        status,
        paymentRef: paymentRef || undefined,
        notes: notes || undefined,
        processedAt: status === "COMPLETED" ? new Date() : undefined,
        processedBy: session.user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Payout ${status.toLowerCase()} successfully`,
      data: payout,
    });
  } catch (error) {
    console.error("Process payout error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process payout" },
      { status: 500 }
    );
  }
}
