import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

interface SalesStatisticsProps {
  data: {
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    pendingOrders: number;
    categoryStats: Array<{
      id: string;
      name: string;
      _count: {
        products: number;
      };
    }>;
  };
}

export function SalesStatistics({ data }: SalesStatisticsProps) {
  const completionRate =
    data.totalOrders > 0
      ? ((data.completedOrders / data.totalOrders) * 100).toFixed(1)
      : "0";

  const cancellationRate =
    data.totalOrders > 0
      ? ((data.cancelledOrders / data.totalOrders) * 100).toFixed(1)
      : "0";

  const stats = [
    {
      title: "Total Orders",
      value: data.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Completed Orders",
      value: data.completedOrders.toLocaleString(),
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
      percentage: `${completionRate}% completion rate`,
    },
    {
      title: "Pending Orders",
      value: data.pendingOrders.toLocaleString(),
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Cancelled Orders",
      value: data.cancelledOrders.toLocaleString(),
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-100",
      percentage: `${cancellationRate}% cancellation rate`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Order Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
              {stat.percentage && (
                <p className="text-xs text-gray-500 mt-1">{stat.percentage}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Category Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Product Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.categoryStats.slice(0, 6).map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <span className="font-medium">{category.name}</span>
                <span className="text-sm text-gray-500">
                  {category._count.products} products
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
