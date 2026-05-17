import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

interface Order {
  id: string;
  status: string;
  createdAt: Date;
  user: {
    name: string;
    email: string;
  };
  items: Array<{
    product: {
      name: string;
    };
  }>;
}

interface RecentActivityProps {
  orders: Order[];
}

export function RecentActivity({ orders }: RecentActivityProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No recent orders found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
        >
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className="font-medium">Order #{order.id.slice(0, 8)}</h4>
              <Badge className={getStatusColor(order.status)}>
                {order.status}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mb-1">
              Customer: {order.user.name} ({order.user.email})
            </p>
            <p className="text-sm text-gray-500">
              Items: {order.items.map((item) => item.product.name).join(", ")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(order.createdAt), {
                addSuffix: true,
              })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
