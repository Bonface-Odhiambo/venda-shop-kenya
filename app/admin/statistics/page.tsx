import { prisma } from "@/lib/prisma";
import { SalesStatistics } from "../_components/sales-statistics";
import { OrdersChart } from "../_components/orders-chart";
import { TopSellersChart } from "../_components/top-sellers-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClientOnly } from "@/components/client-only";

export default async function StatisticsPage() {
  // Fetch statistics data
  const [
    totalOrders,
    completedOrders,
    cancelledOrders,
    pendingOrders,
    monthlyOrdersData,
    topSellers,
    categoryStats,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { status: "COMPLETED" } }),
    prisma.order.count({ where: { status: "CANCELLED" } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    // Get monthly orders for the last 6 months
    prisma.order.groupBy({
      by: ["createdAt"],
      _count: true,
      where: {
        createdAt: {
          gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000),
        },
      },
    }),
    // Get top sellers by order count
    prisma.user.findMany({
      where: { role: "SELLER" },
      select: {
        id: true,
        name: true,
        storeName: true,
        _count: {
          select: {
            orders: true,
            products: true,
          },
        },
      },
      orderBy: {
        orders: {
          _count: "desc",
        },
      },
      take: 10,
    }),
    // Get category statistics
    prisma.productCategory.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        products: {
          _count: "desc",
        },
      },
    }),
  ]);

  const statisticsData = {
    totalOrders,
    completedOrders,
    cancelledOrders,
    pendingOrders,
    monthlyOrdersData,
    topSellers,
    categoryStats,
  };

  return (
    <div className="space-y-8 p-8" style={{ background: 'var(--color-frost-white)', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-black mb-2">
            <span className="gradient-text">Sales Statistics</span>
          </h1>
          <p className="text-gray-600 text-lg">
            Comprehensive sales and performance analytics
          </p>
        </div>

        {/* Statistics Overview */}
        <SalesStatistics data={statisticsData} />

        <ClientOnly>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Orders Chart */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Orders Trend</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Monthly order volume for the last 6 months</p>
              </CardHeader>
              <CardContent className="pt-0">
                <OrdersChart data={monthlyOrdersData} />
              </CardContent>
            </Card>

            {/* Top Sellers */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-semibold">Top Performing Sellers</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Best sellers by order volume</p>
              </CardHeader>
              <CardContent className="pt-0">
                <TopSellersChart sellers={topSellers} />
              </CardContent>
            </Card>
          </div>
        </ClientOnly>
      </div>
    </div>
  );
}
