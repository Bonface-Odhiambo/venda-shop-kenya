import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { generateQuarterlyReport, getWeekInfo } from "@/lib/financial-calculations";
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
    const quarter = searchParams.get("quarter");
    const year = searchParams.get("year");

    let targetQuarter: number;
    let targetYear: number;

    if (quarter && year) {
      targetQuarter = parseInt(quarter);
      targetYear = parseInt(year);
    } else {
      const weekInfo = getWeekInfo();
      targetQuarter = weekInfo.quarter;
      targetYear = weekInfo.year;
    }

    // Get existing report
    const report = await prisma.quarterlyReport.findUnique({
      where: {
        quarter_year: {
          quarter: targetQuarter,
          year: targetYear,
        },
      },
    });

    if (report) {
      return NextResponse.json({
        success: true,
        data: report,
      });
    }

    // Generate new report
    const newReport = await generateQuarterlyReport(targetQuarter, targetYear);

    return NextResponse.json({
      success: true,
      data: newReport,
    });
  } catch (error) {
    console.error("Quarterly report error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch quarterly report" },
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
    const { quarter, year } = body;

    const targetQuarter = quarter || getWeekInfo().quarter;
    const targetYear = year || getWeekInfo().year;

    // Generate report
    const report = await generateQuarterlyReport(targetQuarter, targetYear);

    return NextResponse.json({
      success: true,
      message: `Generated quarterly report for Q${targetQuarter} ${targetYear}`,
      data: report,
    });
  } catch (error) {
    console.error("Generate quarterly report error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to generate quarterly report" },
      { status: 500 }
    );
  }
}
