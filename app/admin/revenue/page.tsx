import { prisma } from "@/lib/prisma";
import { RevenueOverview } from "../_components/revenue-overview";
import { ProfitChart } from "../_components/profit-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function RevenuePage() {
  // Fetch revenue and financial data
  const [
    totalRevenue,
    monthlyRevenue,
    commissionSettings,
    totalTransactions,
    successfulTransactions,
    failedTransactions,
  ] = await Promise.all([
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: "SUCCESS" },
    }),
    // Get monthly revenue for the last 6 months
    prisma.transaction.groupBy({
      by: ["createdAt"],
      _sum: { amount: true },
      where: {
        status: "SUCCESS",
        createdAt: {
          gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000),
        },
      },
    }),
    prisma.globalSettings.findFirst(),
    prisma.transaction.count(),
    prisma.transaction.count({ where: { status: "SUCCESS" } }),
    prisma.transaction.count({ where: { status: "FAILED" } }),
  ]);

  const commissionRate = commissionSettings?.commissionPercentage || 7.0;
  const totalRevenueAmount = totalRevenue._sum.amount || 0;
  const totalCommission = totalRevenueAmount * (commissionRate / 100);
  const netRevenue = totalRevenueAmount - totalCommission;

  const revenueData = {
    totalRevenue: totalRevenueAmount,
    totalCommission,
    netRevenue,
    commissionRate,
    monthlyRevenue,
    totalTransactions,
    successfulTransactions,
    failedTransactions,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Revenue & Profits</h1>
        <p className="text-gray-600 mt-2">
          Financial overview and profit analysis
        </p>
      </div>

      {/* Revenue Overview */}
      <RevenueOverview data={revenueData} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue & Commission Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfitChart
              data={monthlyRevenue}
              commissionRate={commissionRate}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
