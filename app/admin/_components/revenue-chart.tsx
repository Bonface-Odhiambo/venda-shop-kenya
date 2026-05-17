"use client";

import {
  ChartContainer,
  ChartConfig,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

// Mock data for demonstration - in real app, this would be fetched from the server
const chartData = [
  { month: "Jan", revenue: 12000, profit: 3600 },
  { month: "Feb", revenue: 15000, profit: 4500 },
  { month: "Mar", revenue: 18000, profit: 5400 },
  { month: "Apr", revenue: 22000, profit: 6600 },
  { month: "May", revenue: 25000, profit: 7500 },
  { month: "Jun", revenue: 28000, profit: 8400 },
];

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(217, 91%, 60%)",
  },
  profit: {
    label: "Profit",
    color: "hsl(142, 76%, 36%)",
  },
} satisfies ChartConfig;

export function RevenueChart() {
  return (
    <ChartContainer config={chartConfig} className="h-96 w-full">
      <AreaChart 
        data={chartData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <defs>
          <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="hsl(217, 91%, 60%)"
              stopOpacity={0.3}
            />
            <stop
              offset="95%"
              stopColor="hsl(217, 91%, 60%)"
              stopOpacity={0.05}
            />
          </linearGradient>
          <linearGradient id="fillProfit" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="hsl(142, 76%, 36%)"
              stopOpacity={0.3}
            />
            <stop
              offset="95%"
              stopColor="hsl(142, 76%, 36%)"
              stopOpacity={0.05}
            />
          </linearGradient>
        </defs>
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
          tickFormatter={(value) => `$${value / 1000}k`}
        />
        <ChartTooltip 
          content={<ChartTooltipContent 
            formatter={(value) => `$${Number(value).toLocaleString()}`}
          />} 
        />
        <Area
          dataKey="revenue"
          type="monotone"
          fill="url(#fillRevenue)"
          stroke="hsl(217, 91%, 60%)"
          strokeWidth={2}
          dot={false}
        />
        <Area
          dataKey="profit"
          type="monotone"
          fill="url(#fillProfit)"
          stroke="hsl(142, 76%, 36%)"
          strokeWidth={2}
          dot={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
