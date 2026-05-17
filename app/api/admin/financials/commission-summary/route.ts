import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { getWeeklyCommissionSummary, getWeekInfo } from "@/lib/financial-calculations";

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

    const summary = await getWeeklyCommissionSummary(targetWeek, targetYear);

    return NextResponse.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    console.error("Commission summary error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch commission summary" },
      { status: 500 }
    );
  }
}
