import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { generateQuarterlyReport } from "@/lib/financial-calculations";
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
    const year = searchParams.get("year");
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    // Generate all quarterly reports for the year
    const quarters = [1, 2, 3, 4];
    const quarterlyReports = await Promise.all(
      quarters.map(q => generateQuarterlyReport(q, targetYear))
    );

    // Aggregate annual totals
    const annualReport = {
      year: targetYear,
      totalRevenue: 0,
      totalSalesCommission: 0,
      totalDeliveryCommission: 0,
      totalPlatformEarnings: 0,
      totalSellerPayouts: 0,
      totalDeliveryPayouts: 0,
      totalPayouts: 0,
      totalOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      mpesaRevenue: 0,
      cardRevenue: 0,
      quarterlyBreakdown: quarterlyReports,
    };

    for (const report of quarterlyReports) {
      annualReport.totalRevenue += report.totalRevenue;
      annualReport.totalSalesCommission += report.totalSalesCommission;
      annualReport.totalDeliveryCommission += report.totalDeliveryCommission;
      annualReport.totalPlatformEarnings += report.totalPlatformEarnings;
      annualReport.totalSellerPayouts += report.totalSellerPayouts;
      annualReport.totalDeliveryPayouts += report.totalDeliveryPayouts;
      annualReport.totalPayouts += report.totalPayouts;
      annualReport.totalOrders += report.totalOrders;
      annualReport.completedOrders += report.completedOrders;
      annualReport.cancelledOrders += report.cancelledOrders;
      annualReport.mpesaRevenue += report.mpesaRevenue;
      annualReport.cardRevenue += report.cardRevenue;
    }

    return NextResponse.json({
      success: true,
      data: annualReport,
    });
  } catch (error) {
    console.error("Annual report error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch annual report" },
      { status: 500 }
    );
  }
}
