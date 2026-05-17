"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Store,
  Truck,
  ShoppingCart,
  DollarSign,
  AlertCircle,
} from "lucide-react";

interface DashboardStatsProps {
  data: {
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    totalDeliveryPersons: number;
    pendingDeliveryPersons: number;
    totalOrders: number;
    totalRevenue: number;
    weeklyDealRequests: number;
  };
}

export function DashboardStats({ data }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Users",
      value: data.totalUsers.toLocaleString(),
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Sellers",
      value: data.totalSellers.toLocaleString(),
      icon: Store,
      color: "text-green-600",
      bgColor: "bg-green-100",
      badge:
        data.pendingSellers > 0
          ? {
              label: `${data.pendingSellers} pending`,
              variant: "secondary" as const,
            }
          : undefined,
    },
    {
      title: "Delivery Persons",
      value: data.totalDeliveryPersons.toLocaleString(),
      icon: Truck,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      badge:
        data.pendingDeliveryPersons > 0
          ? {
              label: `${data.pendingDeliveryPersons} pending`,
              variant: "secondary" as const,
            }
          : undefined,
    },
    {
      title: "Total Orders",
      value: data.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Total Revenue",
      value: `KSh ${data.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      title: "Deal Requests (7d)",
      value: data.weeklyDealRequests.toLocaleString(),
      icon: AlertCircle,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <Card 
          key={stat.title}
          className="relative overflow-hidden transition-all duration-300 hover:shadow-lg border-l-4"
          style={{
            borderLeftColor: '#00E676',
          }}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-gray-600 uppercase tracking-wider">
              {stat.title}
            </CardTitle>
            <div 
              className={`p-3 rounded-lg ${stat.bgColor}`}
            >
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stat.value}
              </div>
              {stat.badge && (
                <Badge 
                  variant={stat.badge.variant}
                  className="ml-2"
                >
                  {stat.badge.label}
                </Badge>
              )}
            </div>
            {/* Trend Indicator */}
            <div className="mt-3 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold text-green-700 bg-green-50">
              <span>↑</span>
              <span>+12.5%</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
