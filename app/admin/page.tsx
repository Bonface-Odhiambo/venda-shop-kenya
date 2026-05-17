import { prisma } from "@/lib/prisma";
import { DashboardStats } from "./_components/dashboard-stats";
import { RevenueChart } from "./_components/revenue-chart";
import { RecentActivity } from "./_components/recent-activity";
import { QuickActions } from "./_components/quick-actions";
import { MonitoringWidgets } from "./_components/monitoring-widgets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClientOnly } from "@/components/client-only";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  // Fetch dashboard data server-side in batches to avoid connection pool timeout
  // Batch 1: User-related queries
  const [totalUsers, sellers, deliveryPersons] = await Promise.all([
    prisma.user.count(),
    prisma.user.findMany({
      where: { role: "SELLER" },
      select: { id: true, sellerStatus: true },
    }),
    prisma.user.findMany({
      where: { role: "DELIVERY_PERSON" },
      select: { id: true, deliveryPersonStatus: true },
    }),
  ]);

  const totalSellers = sellers.length;
  const pendingSellers = sellers.filter((s: { sellerStatus: string | null }) => s.sellerStatus === "PENDING").length;
  const totalDeliveryPersons = deliveryPersons.length;
  const pendingDeliveryPersons = deliveryPersons.filter(
    (d: { deliveryPersonStatus: string | null }) => d.deliveryPersonStatus === "PENDING"
  ).length;

  // Batch 2: Order and transaction queries
  const [totalOrders, totalRevenue, recentOrders, dealRequests] = await Promise.all([
    prisma.order.count(),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { status: "SUCCESS" },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    }),
    prisma.dealRequest.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    }),
  ]);

  const dashboardData = {
    totalUsers,
    totalSellers,
    pendingSellers,
    totalDeliveryPersons,
    pendingDeliveryPersons,
    totalOrders,
    totalRevenue: totalRevenue._sum.amount || 0,
    recentOrders,
    weeklyDealRequests: dealRequests,
  };

  return (
    <div className="space-y-8 p-8" style={{ background: 'var(--color-frost-white)', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-black mb-2">
            <span className="gradient-text">Admin Dashboard</span>
          </h1>
          <p className="text-gray-600 text-lg">
            Overview of your marketplace performance
          </p>
        </div>

        {/* Dashboard Stats */}
        <DashboardStats data={dashboardData} />

        {/* System Monitoring */}
        <ClientOnly>
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-4">System Monitoring</h2>
            <MonitoringWidgets />
          </div>
        </ClientOnly>

      <ClientOnly>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart - Takes 2 columns on large screens */}
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-semibold">Revenue Overview</CardTitle>
              <p className="text-sm text-gray-500 mt-1">Monthly revenue and profit trends</p>
            </CardHeader>
            <CardContent className="pt-0">
              <RevenueChart />
            </CardContent>
          </Card>

          {/* Quick Actions - Takes 1 column on large screens */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
              <p className="text-sm text-gray-500 mt-1">Pending reviews</p>
            </CardHeader>
            <CardContent className="pt-0">
              <QuickActions
                pendingSellers={pendingSellers}
                pendingDeliveryPersons={pendingDeliveryPersons}
                weeklyDealRequests={dealRequests}
              />
            </CardContent>
          </Card>
        </div>
      </ClientOnly>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <RecentActivity orders={recentOrders} />
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
