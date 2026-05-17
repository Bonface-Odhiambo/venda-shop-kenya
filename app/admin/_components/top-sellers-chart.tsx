"use client";

import {
  ChartContainer,
  ChartConfig,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";

interface TopSellersChartProps {
  sellers: Array<{
    id: string;
    name: string;
    storeName: string | null;
    _count: {
      orders: number;
      products: number;
    };
  }>;
}

const chartConfig = {
  orders: {
    label: "Orders",
    color: "hsl(var(--chart-1))",
  },
  products: {
    label: "Products",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function TopSellersChart({ sellers }: TopSellersChartProps) {
  const chartData = sellers.slice(0, 5).map((seller) => ({
    name: seller.storeName || seller.name,
    orders: seller._count.orders,
    products: seller._count.products,
  }));

  return (
    <div className="space-y-6">
      <ChartContainer config={chartConfig} className="h-96 w-full">
        <BarChart data={chartData} layout="horizontal" margin={{ top: 10, right: 30, left: 150, bottom: 0 }}>
          <XAxis 
            type="number" 
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            dataKey="name"
            type="category"
            width={140}
            tick={{ fontSize: 12 }}
            stroke="hsl(var(--muted-foreground))"
            tickLine={false}
            axisLine={false}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey="orders"
            fill="hsl(262, 83%, 58%)"
            radius={[0, 8, 8, 0]}
          />
        </BarChart>
      </ChartContainer>

      {/* Detailed List */}
      <div className="space-y-3">
        {sellers.slice(0, 10).map((seller, index) => (
          <div
            key={seller.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md hover:bg-gray-50 transition-all duration-200"
          >
            <div className="flex items-center space-x-3 flex-1">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 font-semibold text-sm">
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">
                  {seller.storeName || seller.name}
                </div>
                <div className="text-sm text-gray-500">
                  {seller._count.products} products
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-blue-600 text-lg">
                {seller._count.orders}
              </div>
              <div className="text-xs text-gray-500">orders</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
