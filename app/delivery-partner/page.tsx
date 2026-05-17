"use client";

import { useState, useEffect } from "react";

export const dynamic = 'force-dynamic';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Package, TruckIcon, CheckCircle, Clock, MapPin, Phone, User, LogOut } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type DeliveryStatus = "PENDING" | "ASSIGNED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

interface Delivery {
  id: string;
  deliveryStatus: DeliveryStatus;
  deliveryAddress: string | null;
  deliveryPhone: string | null;
  deliveryNotes: string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    pricePerOne: number;
    product: {
      name: string;
      images: { url: string }[];
      seller: {
        id: string;
        name: string;
        phoneNumber: string | null;
      };
    };
  }[];
  user: {
    name: string;
    phoneNumber: string | null;
  };
}

interface Stats {
  activeDeliveries: number;
  totalDeliveries: number;
  todayDeliveries: number;
}

const statusColors: Record<DeliveryStatus, string> = {
  PENDING: "bg-gray-500",
  ASSIGNED: "bg-blue-500",
  PICKED_UP: "bg-yellow-500",
  IN_TRANSIT: "bg-purple-500",
  DELIVERED: "bg-green-500",
  FAILED: "bg-red-500",
};

const statusLabels: Record<DeliveryStatus, string> = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  DELIVERED: "Delivered",
  FAILED: "Failed",
};

function DashboardContent() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [stats, setStats] = useState<Stats>({ activeDeliveries: 0, totalDeliveries: 0, todayDeliveries: 0 });
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const router = useRouter();
  const session = authClient.useSession();

  useEffect(() => {
    if (session.data) {
      fetchDeliveries();
      fetchStats();
    }
  }, [session.data]);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch("/api/delivery-partner/deliveries");
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data);
      }
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      toast.error("Failed to load deliveries");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/delivery-partner/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const updateDeliveryStatus = async (orderId: string, newStatus: DeliveryStatus) => {
    setUpdatingStatus(orderId);
    try {
      const response = await fetch("/api/delivery-partner/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (response.ok) {
        toast.success(`Delivery status updated to ${statusLabels[newStatus]}`);
        fetchDeliveries();
        fetchStats();
      } else {
        toast.error("Failed to update delivery status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update delivery status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getNextStatus = (currentStatus: DeliveryStatus): DeliveryStatus | null => {
    const statusFlow: Record<DeliveryStatus, DeliveryStatus | null> = {
      PENDING: "ASSIGNED",
      ASSIGNED: "PICKED_UP",
      PICKED_UP: "IN_TRANSIT",
      IN_TRANSIT: "DELIVERED",
      DELIVERED: null,
      FAILED: null,
    };
    return statusFlow[currentStatus];
  };

  const activeDeliveries = deliveries.filter(d => 
    ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"].includes(d.deliveryStatus)
  );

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
          onError: () => {
            toast.error("Failed to logout");
          },
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Delivery Partner Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {session.data?.user.name}!
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleLogout}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Deliveries</CardTitle>
            <TruckIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeDeliveries}</div>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deliveries</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDeliveries}</div>
            <p className="text-xs text-muted-foreground">All time completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Deliveries</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayDeliveries}</div>
            <p className="text-xs text-muted-foreground">Delivered today</p>
          </CardContent>
        </Card>
      </div>

      {/* Active Deliveries */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Active Deliveries</h2>
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : activeDeliveries.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No active deliveries at the moment</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {activeDeliveries.map((delivery) => {
              const nextStatus = getNextStatus(delivery.deliveryStatus);
              const totalAmount = delivery.items.reduce(
                (sum, item) => sum + item.quantity * item.pricePerOne,
                0
              );

              return (
                <Card key={delivery.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">Order #{delivery.id.slice(0, 8)}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(delivery.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge className={statusColors[delivery.deliveryStatus]}>
                        {statusLabels[delivery.deliveryStatus]}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Seller Info - For Pickup */}
                    <div className="bg-blue-50 p-3 rounded-lg space-y-2">
                      <p className="text-xs font-semibold text-blue-900 uppercase">Pickup From Seller</p>
                      {delivery.items.length > 0 && delivery.items[0].product.seller && (
                        <>
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-blue-900">{delivery.items[0].product.seller.name}</span>
                          </div>
                          {delivery.items[0].product.seller.phoneNumber && (
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4 text-blue-600" />
                              <a 
                                href={`tel:${delivery.items[0].product.seller.phoneNumber}`}
                                className="font-medium text-blue-700 hover:underline"
                              >
                                {delivery.items[0].product.seller.phoneNumber}
                              </a>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <Separator />

                    {/* Customer Info - For Delivery */}
                    <div className="bg-green-50 p-3 rounded-lg space-y-2">
                      <p className="text-xs font-semibold text-green-900 uppercase">Deliver To Customer</p>
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-green-600" />
                        <span className="font-medium text-green-900">{delivery.user.name}</span>
                      </div>
                      {delivery.user.phoneNumber && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-green-600" />
                          <a 
                            href={`tel:${delivery.user.phoneNumber}`}
                            className="font-medium text-green-700 hover:underline"
                          >
                            {delivery.user.phoneNumber}
                          </a>
                        </div>
                      )}
                      {delivery.deliveryAddress && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-green-600" />
                          <span className="text-green-900">{delivery.deliveryAddress}</span>
                        </div>
                      )}
                    </div>

                    <Separator />

                    {/* Items */}
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Items ({delivery.items.length})</p>
                      {delivery.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span>
                            {item.product.name} x{item.quantity}
                          </span>
                          <span className="font-medium">
                            {formatCurrency(item.quantity * item.pricePerOne)}
                          </span>
                        </div>
                      ))}
                      <Separator />
                      <div className="flex justify-between font-bold">
                        <span>Total</span>
                        <span>{formatCurrency(totalAmount)}</span>
                      </div>
                    </div>

                    {delivery.deliveryNotes && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-sm font-medium mb-1">Delivery Notes</p>
                          <p className="text-sm text-muted-foreground">{delivery.deliveryNotes}</p>
                        </div>
                      </>
                    )}

                    {/* Action Buttons */}
                    {nextStatus && (
                      <Button
                        onClick={() => updateDeliveryStatus(delivery.id, nextStatus)}
                        disabled={updatingStatus === delivery.id}
                        className="w-full"
                      >
                        {updatingStatus === delivery.id
                          ? "Updating..."
                          : `Mark as ${statusLabels[nextStatus]}`}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DeliveryPartnerDashboard() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="text-center py-8">Loading...</div>
      </div>
    );
  }

  return <DashboardContent />;
}
