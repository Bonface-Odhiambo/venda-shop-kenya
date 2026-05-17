"use client";

import {
  ChartContainer,
  ChartConfig,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { format, subMonths, startOfMonth } from "date-fns";

interface OrdersChartProps {
  data: Array<{
    createdAt: Date;
    _count: number;
  }>;
}

const chartConfig = {
  orders: {
    label: "Orders",
    color: "hsl(262, 83%, 58%)",
  },
} satisfies ChartConfig;

export function OrdersChart({ data }: OrdersChartProps) {
  // Process the data to create monthly aggregates for the last 6 months
  const processedData = [];

  for (let i = 5; i >= 0; i--) {
    const monthStart = startOfMonth(subMonths(new Date(), i));
    const monthName = format(monthStart, "MMM");

    // Count orders for this month
    const ordersInMonth = data
      .filter((order) => {
        const orderMonth = startOfMonth(new Date(order.createdAt));
        return orderMonth.getTime() === monthStart.getTime();
      })
      .reduce((sum, order) => sum + order._count, 0);

    processedData.push({
      month: monthName,
      orders: ordersInMonth,
    });
  }

  return (
    <ChartContainer config={chartConfig} className="h-96 w-full">
      <LineChart 
        data={processedData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid 
          strokeDasharray="3 3" 
          stroke="hsl(var(--border))" 
          opacity={0.3}
        />
        <XAxis 
          dataKey="month" 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <ChartTooltip 
          content={<ChartTooltipContent 
            formatter={(value) => `${value} orders`}
          />} 
        />
        <Line
          dataKey="orders"
          type="monotone"
          stroke="hsl(262, 83%, 58%)"
          strokeWidth={3}
          dot={{ 
            fill: "hsl(262, 83%, 58%)", 
            strokeWidth: 2,
            r: 4,
            stroke: "#fff"
          }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ChartContainer>
  );
}
