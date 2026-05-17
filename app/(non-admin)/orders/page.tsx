"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Search,
  Calendar,
  MapPin,
  Phone,
  Eye,
  Download,
  Loader2
} from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import Link from "next/link";

interface OrderItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  seller: {
    name: string;
    storeName?: string;
  };
}

interface OrderHistory {
  title: string;
  description?: string;
  createdAt: string;
}

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  type: string;
  items: OrderItem[];
  history: OrderHistory[];
  transaction?: {
    status: string;
    amount: number;
  };
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case "pending":
      return <Clock className="h-4 w-4" />;
    case "completed":
      return <CheckCircle className="h-4 w-4" />;
    case "cancelled":
      return <XCircle className="h-4 w-4" />;
    default:
      return <Package className="h-4 w-4" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "pending":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "completed":
      return "bg-green-100 text-green-800 border-green-200";
    case "cancelled":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/orders');
      
      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }
      
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Filter orders based on search and status
  const filteredOrders = orders.filter((order) => {
    if (!searchTerm.trim()) {
      // If no search term, only apply status filter
      return statusFilter === "all" || order.status === statusFilter;
    }

    const searchLower = searchTerm.toLowerCase().trim();
    
    const matchesSearch = 
      // Search by Order ID
      order.id.toLowerCase().includes(searchLower) ||
      // Search by product names
      order.items.some(item => 
        item.name.toLowerCase().includes(searchLower)
      ) ||
      // Search by seller names
      order.items.some(item => 
        item.seller.name.toLowerCase().includes(searchLower) ||
        (item.seller.storeName && item.seller.storeName.toLowerCase().includes(searchLower))
      ) ||
      // Search by status
      order.status.toLowerCase().includes(searchLower) ||
      // Search by total amount (convert to string)
      order.total.toString().includes(searchTerm.trim()) ||
      // Search by date (formatted)
      formatDate(order.date).toLowerCase().includes(searchLower) ||
      // Search by order type
      order.type.toLowerCase().includes(searchLower);
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-black mb-2">
              <span className="gradient-cta-text">My Orders</span>
            </h1>
            <p className="text-muted-foreground">Track and manage your order history</p>
          </div>
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading orders...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-black mb-2">
              <span className="gradient-cta-text">My Orders</span>
            </h1>
            <p className="text-muted-foreground">Track and manage your order history</p>
          </div>
          <Card className="glass-card border-0 rounded-2xl text-center py-16">
            <CardContent>
              <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Error loading orders</h3>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button onClick={fetchOrders}>Try Again</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-black mb-2">
            <span className="gradient-cta-text">My Orders</span>
          </h1>
          <p className="text-muted-foreground">Track and manage your order history</p>
        </div>

        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Shopping
          </Link>
        </Button>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by order ID, product name, seller, status, or date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Search Results Info */}
        {(searchTerm.trim() || statusFilter !== "all") && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800 text-sm">
              {filteredOrders.length === 0 ? (
                <>No orders found matching your criteria</>
              ) : (
                <>
                  Showing {filteredOrders.length} of {orders.length} orders
                  {searchTerm.trim() && (
                    <> matching "<span className="font-semibold">{searchTerm}</span>"</>
                  )}
                  {statusFilter !== "all" && (
                    <> with status "<span className="font-semibold capitalize">{statusFilter}</span>"</>
                  )}
                </>
              )}
            </p>
            {(searchTerm.trim() || statusFilter !== "all") && (
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="text-blue-600 p-0 h-auto mt-1"
              >
                Clear filters
              </Button>
            )}
          </div>
        )}

        {/* Orders List */}
        <div className="space-y-6">
          {filteredOrders.length === 0 ? (
            // Empty State
            <Card className="glass-card border-0 rounded-2xl text-center py-16">
              <CardContent>
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No orders found</h3>
                <p className="text-muted-foreground mb-6">
                  {searchTerm || statusFilter !== "all" 
                    ? "Try adjusting your search or filter criteria"
                    : "You haven't placed any orders yet"
                  }
                </p>
                <Button asChild>
                  <Link href="/">Start Shopping</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            filteredOrders.map((order) => (
              <Card key={order.id} className="glass-card border-0 rounded-2xl overflow-hidden">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-lg font-bold">{order.id}</CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(order.date)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="h-4 w-4" />
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={`${getStatusColor(order.status)} border`}>
                        {getStatusIcon(order.status)}
                        <span className="ml-1 capitalize">{order.status}</span>
                      </Badge>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {formatCurrency(order.total)}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Order Items Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {order.items.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/venda-logo.png';
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm truncate">{item.name}</h4>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="flex items-center justify-center p-3 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                        <span className="text-sm text-gray-500">
                          +{order.items.length - 3} more item{order.items.length - 3 !== 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Expanded Order Details */}
                  {expandedOrder === order.id && (
                    <div className="mt-6 space-y-4 border-t pt-4">
                      {/* Order History */}
                      {order.history.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-3">Order History</h4>
                          <div className="space-y-2">
                            {order.history.map((historyItem, index) => (
                              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{historyItem.title}</p>
                                  {historyItem.description && (
                                    <p className="text-sm text-gray-600 mt-1">{historyItem.description}</p>
                                  )}
                                  <p className="text-xs text-gray-500 mt-1">
                                    {new Date(historyItem.createdAt).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Transaction Info */}
                      {order.transaction && (
                        <div>
                          <h4 className="font-semibold mb-3">Payment Information</h4>
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">Payment Status</span>
                              <Badge className={`${order.transaction.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} border`}>
                                {order.transaction.status === 'success' ? 'Paid' : 'Failed'}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-sm text-gray-600">Amount Paid</span>
                              <span className="font-semibold">{formatCurrency(order.transaction.amount)}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Order Type */}
                      <div>
                        <h4 className="font-semibold mb-3">Order Type</h4>
                        <Badge variant="outline" className="capitalize">
                          {order.type}
                        </Badge>
                      </div>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="flex flex-col sm:flex-row gap-3 justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                    className="flex items-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    {expandedOrder === order.id ? 'Hide Details' : 'View Details'}
                  </Button>
                  
                  <div className="flex gap-2">
                    {order.status === "completed" && (
                      <Button variant="outline" size="sm" className="flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Invoice
                      </Button>
                    )}
                    
                    {order.status === "completed" && (
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        Reorder
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </Card>
            ))
          )}
        </div>

        {/* Order Summary Stats */}
        {filteredOrders.length > 0 && (
          <Card className="glass-card border-0 rounded-2xl mt-8">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{orders.filter(o => o.status === 'pending').length}</div>
                  <div className="text-sm text-blue-600">Pending</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{orders.filter(o => o.status === 'completed').length}</div>
                  <div className="text-sm text-orange-600">Completed</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{orders.filter(o => o.status === 'cancelled').length}</div>
                  <div className="text-sm text-red-600">Cancelled</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">{orders.length}</div>
                  <div className="text-sm text-gray-600">Total Orders</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
