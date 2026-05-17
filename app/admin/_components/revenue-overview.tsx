import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, CreditCard, AlertCircle } from "lucide-react";

interface RevenueOverviewProps {
  data: {
    totalRevenue: number;
    totalCommission: number;
    netRevenue: number;
    commissionRate: number;
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
  };
}

export function RevenueOverview({ data }: RevenueOverviewProps) {
  const successRate =
    data.totalTransactions > 0
      ? ((data.successfulTransactions / data.totalTransactions) * 100).toFixed(
          1
        )
      : "0";

  const stats = [
    {
      title: "Total Revenue",
      value: `KSh ${data.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
      description: "Gross revenue from all transactions",
    },
    {
      title: "Platform Commission",
      value: `KSh ${data.totalCommission.toLocaleString()}`,
      icon: TrendingUp,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      description: `${data.commissionRate}% commission rate`,
    },
    {
      title: "Net Revenue",
      value: `KSh ${data.netRevenue.toLocaleString()}`,
      icon: CreditCard,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      description: "Revenue after commission deduction",
    },
    {
      title: "Transaction Success Rate",
      value: `${successRate}%`,
      icon: AlertCircle,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      description: `${data.successfulTransactions}/${data.totalTransactions} successful`,
    },
  ];

  return (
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
            <div className={`text-2xl font-bold ${stat.color} mb-1`}>
              {stat.value}
            </div>
            <p className="text-xs text-gray-500">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
