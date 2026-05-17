"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Truck, Handshake, Ticket, Wallet } from "lucide-react";
import Link from "next/link";

interface QuickActionsProps {
  pendingSellers: number;
  pendingDeliveryPersons: number;
  weeklyDealRequests: number;
}

export function QuickActions({
  pendingSellers,
  pendingDeliveryPersons,
  weeklyDealRequests,
}: QuickActionsProps) {
  const actions = [
    {
      title: "Review Sellers",
      description: "Approve or reject pending seller applications",
      href: "/admin/sellers",
      icon: Users,
      badge: pendingSellers > 0 ? pendingSellers : null,
      variant: "default" as const,
    },
    {
      title: "Review Delivery Persons",
      description: "Manage delivery person applications",
      href: "/admin/delivery",
      icon: Truck,
      badge: pendingDeliveryPersons > 0 ? pendingDeliveryPersons : null,
      variant: "secondary" as const,
    },
    {
      title: "Deal Requests",
      description: "Review new deal and partnership requests",
      href: "/admin/deals",
      icon: Handshake,
      badge: weeklyDealRequests > 0 ? weeklyDealRequests : null,
      variant: "outline" as const,
    },
    {
      title: "Coupon Management",
      description: "Create and manage discount coupons",
      href: "/admin/coupons",
      icon: Ticket,
      badge: null,
      variant: "outline" as const,
    },
    {
      title: "Financials",
      description: "View financial reports and transactions",
      href: "/admin/financials",
      icon: Wallet,
      badge: null,
      variant: "outline" as const,
    },
  ];

  return (
    <div className="space-y-3">
      {actions.map((action) => (
        <Link href={action.href} key={action.title}>
          <div className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer group">
            <div className="flex items-center space-x-3 flex-1">
              <div className="p-2.5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg group-hover:from-blue-100 group-hover:to-blue-200 transition-colors">
                <action.icon className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{action.title}</h3>
                  {action.badge && (
                    <Badge variant="destructive" className="animate-pulse">
                      {action.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{action.description}</p>
              </div>
            </div>
            <Button 
              variant={action.variant} 
              size="sm"
              className="ml-2 whitespace-nowrap"
            >
              View
            </Button>
          </div>
        </Link>
      ))}
    </div>
  );
}
