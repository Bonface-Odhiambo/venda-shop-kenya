"use client";

import {
  ChartContainer,
  ChartConfig,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { format, subMonths, startOfMonth } from "date-fns";

interface ProfitChartProps {
  data: Array<{
    createdAt: Date;
    _sum: {
      amount: number | null;
    };
  }>;
  commissionRate: number;
}

const chartConfig = {
  revenue: {
    label: "Gross Revenue",
    color: "hsl(var(--chart-1))",
  },
  commission: {
    label: "Commission",
    color: "hsl(var(--chart-2))",
  },
  net: {
    label: "Net Revenue",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export function ProfitChart({ data, commissionRate }: ProfitChartProps) {
  // Process the data to create monthly aggregates for the last 6 months
  const processedData = [];

  for (let i = 5; i >= 0; i--) {
    const monthStart = startOfMonth(subMonths(new Date(), i));
    const monthName = format(monthStart, "MMM yyyy");

    // Sum revenue for this month
    const monthlyRevenue = data
      .filter((transaction) => {
        const transactionMonth = startOfMonth(new Date(transaction.createdAt));
        return transactionMonth.getTime() === monthStart.getTime();
      })
      .reduce((sum, transaction) => sum + (transaction._sum.amount || 0), 0);

    const commission = monthlyRevenue * (commissionRate / 100);
    const netRevenue = monthlyRevenue - commission;

    processedData.push({
      month: monthName,
      revenue: monthlyRevenue,
      commission: commission,
      net: netRevenue,
    });
  }

  return (
    <ChartContainer config={chartConfig} className="h-80">
      <AreaChart data={processedData}>
        <defs>
          <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-revenue)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-revenue)"
              stopOpacity={0.1}
            />
          </linearGradient>
          <linearGradient id="fillCommission" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-commission)"
              stopOpacity={0.8}
            />
            <stop
              offset="95%"
              stopColor="var(--color-commission)"
              stopOpacity={0.1}
            />
          </linearGradient>
          <linearGradient id="fillNet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-net)" stopOpacity={0.8} />
            <stop offset="95%" stopColor="var(--color-net)" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <XAxis dataKey="month" />
        <YAxis />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          dataKey="revenue"
          type="monotone"
          fill="url(#fillRevenue)"
          fillOpacity={0.4}
          stroke="var(--color-revenue)"
          strokeWidth={2}
        />
        <Area
          dataKey="commission"
          type="monotone"
          fill="url(#fillCommission)"
          fillOpacity={0.4}
          stroke="var(--color-commission)"
          strokeWidth={2}
        />
        <Area
          dataKey="net"
          type="monotone"
          fill="url(#fillNet)"
          fillOpacity={0.4}
          stroke="var(--color-net)"
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  );
}
