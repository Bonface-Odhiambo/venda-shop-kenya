"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Users,
  Truck,
  BarChart3,
  DollarSign,
  Handshake,
  Phone,
  Home,
  Settings,
  Tags,
  LogOut,
  Megaphone,
  Wallet,
  AlertCircle,
  PackageX,
  TrendingUp,
  Ticket,
  Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: Home },
  { name: "Analytics", href: "/admin/analytics", icon: TrendingUp },
  { name: "Hero Banners", href: "/admin/hero-banners", icon: ImageIcon },
  { name: "Disputes", href: "/admin/disputes", icon: AlertCircle },
  { name: "Returns & Refunds", href: "/admin/returns", icon: PackageX },
  { name: "Sales Statistics", href: "/admin/statistics", icon: BarChart3 },
  { name: "Revenue & Profits", href: "/admin/revenue", icon: DollarSign },
  { name: "Ads Management", href: "/admin/ads", icon: Megaphone },
  { name: "User Data", href: "/admin/users", icon: Phone },
  { name: "Settings", href: "/admin/settings", icon: Settings },
  { name: "Product Categories", href: "/admin/product-categories", icon: Tags },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            // Refresh the router to update UI immediately
            router.refresh();
            router.push("/login");
          },
          onError: (error) => {
            toast.error("Failed to logout");
          },
        },
      });
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <div className="w-64 bg-white shadow-lg flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
      </div>

      <Separator />

      <nav className="mt-6 px-3 flex-1">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start",
                      isActive && "bg-primary text-primary-foreground"
                    )}
                  >
                    <item.icon className="mr-3 h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Separator />

      <div className="p-3">
        <Button
          variant="ghost"
          className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={handleLogout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
