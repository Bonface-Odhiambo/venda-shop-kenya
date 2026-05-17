import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { calculateWeeklyPayouts, getWeekInfo, getWeekDates } from "@/lib/financial-calculations";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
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

    const searchParams = req.nextUrl.searchParams;
    const weekNumber = searchParams.get("weekNumber");
    const year = searchParams.get("year");

    let targetWeek: number;
    let targetYear: number;

    if (weekNumber && year) {
      targetWeek = parseInt(weekNumber);
      targetYear = parseInt(year);
    } else {
      const weekInfo = getWeekInfo();
      targetWeek = weekInfo.weekNumber;
      targetYear = weekInfo.year;
    }

    // Get existing payouts for the week
    const payouts = await prisma.weeklyPayout.findMany({
      where: {
        weekNumber: targetWeek,
        year: targetYear,
      },
      orderBy: {
        recipientName: "asc",
      },
    });

    const { weekStart, weekEnd } = getWeekDates(targetWeek, targetYear);

    return NextResponse.json({
      success: true,
      data: {
        weekNumber: targetWeek,
        year: targetYear,
        weekStart,
        weekEnd,
        payouts,
        totalPayouts: payouts.reduce((sum, p) => sum + p.netAmount, 0),
        totalCommission: payouts.reduce((sum, p) => sum + p.platformCommission, 0),
      },
    });
  } catch (error) {
    console.error("Weekly payouts error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch weekly payouts" },
      { status: 500 }
    );
  }
}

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
    const { weekNumber, year } = body;

    const targetWeek = weekNumber || getWeekInfo().weekNumber;
    const targetYear = year || getWeekInfo().year;

    // Calculate payouts for the week
    const payouts = await calculateWeeklyPayouts(targetWeek, targetYear);

    return NextResponse.json({
      success: true,
      message: `Generated ${payouts.length} payouts for week ${targetWeek}, ${targetYear}`,
      data: payouts,
    });
  } catch (error) {
    console.error("Calculate payouts error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to calculate payouts" },
      { status: 500 }
    );
  }
}
