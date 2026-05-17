"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Package, AlertTriangle, TrendingUp, History, Plus, Minus, Edit } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/formatters";

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  stockStatus: string;
  trackInventory: boolean;
}

interface InventoryHistoryItem {
  id: string;
  action: string;
  quantityChanged: number;
  stockBefore: number;
  stockAfter: number;
  reason: string | null;
  createdAt: string;
}

export default function SellerInventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  const [inventoryHistory, setInventoryHistory] = useState<InventoryHistoryItem[]>([]);
  const [updateAction, setUpdateAction] = useState<"restock" | "adjust" | "damage" | "loss">("restock");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const session = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (session.isPending) {
      return; // Wait for session to load
    }

    if (!session.data?.user) {
      // Not logged in, redirect to login
      router.push("/login");
      return;
    }

    if (session.data.user.role !== "SELLER") {
      // Not a seller, redirect to homepage
      toast.error("Access denied. Seller account required.");
      router.push("/");
      return;
    }

    // User is a seller, fetch products
    fetchProducts();
  }, [session.data, session.isPending, router]);

  const fetchProducts = async () => {
    try {
      // Fetch seller's products
      const response = await fetch("/api/seller/products");
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInventoryHistory = async (productId: string) => {
    try {
      const response = await fetch(`/api/inventory/${productId}`);
      if (response.ok) {
        const data = await response.json();
        setInventoryHistory(data.history || []);
      }
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error("Failed to load inventory history");
    }
  };

  const handleOpenUpdateDialog = (product: Product) => {
    setSelectedProduct(product);
    setShowUpdateDialog(true);
    setQuantity("");
    setReason("");
    setUpdateAction("restock");
  };

  const handleOpenHistoryDialog = async (product: Product) => {
    setSelectedProduct(product);
    setShowHistoryDialog(true);
    await fetchInventoryHistory(product.id);
  };

  const handleUpdateStock = async () => {
    if (!selectedProduct || !quantity) {
      toast.error("Please enter a quantity");
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    setIsSubmitting(true);

    try {
      // Map frontend action to API enum values
      const actionMap: Record<string, string> = {
        restock: "RESTOCK",
        adjust: "ADJUSTMENT",
        damage: "DAMAGE",
        loss: "LOSS",
      };

      const response = await fetch(`/api/inventory/${selectedProduct.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: actionMap[updateAction] || "RESTOCK",
          quantity: qty,
          reason: reason || undefined,
        }),
      });

      if (response.ok) {
        toast.success("Stock updated successfully");
        setShowUpdateDialog(false);
        fetchProducts();
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to update stock");
      }
    } catch (error) {
      console.error("Error updating stock:", error);
      toast.error("Failed to update stock");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStockStatusBadge = (status: string) => {
    switch (status) {
      case "IN_STOCK":
        return <Badge className="bg-green-100 text-green-800">In Stock</Badge>;
      case "LOW_STOCK":
        return <Badge className="bg-yellow-100 text-yellow-800">Low Stock</Badge>;
      case "OUT_OF_STOCK":
        return <Badge className="bg-red-100 text-red-800">Out of Stock</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const lowStockProducts = products.filter(p => p.stockStatus === "LOW_STOCK");
  const outOfStockProducts = products.filter(p => p.stockStatus === "OUT_OF_STOCK");

  if (session.isPending || isLoading) {
    return (
      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
        <div className="container mx-auto px-4 max-w-7xl">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Inventory Management</h1>
          <p className="text-muted-foreground">Manage your product stock levels</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-0 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.length}</div>
              <p className="text-xs text-muted-foreground">
                Tracking inventory
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{lowStockProducts.length}</div>
              <p className="text-xs text-muted-foreground">
                Products need restocking
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
              <TrendingUp className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{outOfStockProducts.length}</div>
              <p className="text-xs text-muted-foreground">
                Products unavailable
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Products Table */}
        <Card className="glass-card border-0 rounded-2xl">
          <CardHeader>
            <CardTitle>Product Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Threshold</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No products found
                      </TableCell>
                    </TableRow>
                  ) : (
                    products.map(product => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{formatCurrency(product.price)}</TableCell>
                        <TableCell>
                          <span className={product.stock <= product.lowStockThreshold ? "text-red-600 font-bold" : ""}>
                            {product.stock}
                          </span>
                        </TableCell>
                        <TableCell>{product.lowStockThreshold}</TableCell>
                        <TableCell>{getStockStatusBadge(product.stockStatus)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenUpdateDialog(product)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Update
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenHistoryDialog(product)}
                            >
                              <History className="h-4 w-4 mr-1" />
                              History
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Update Stock Dialog */}
        <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Stock - {selectedProduct?.name}</DialogTitle>
              <DialogDescription>
                Current stock: {selectedProduct?.stock} units
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Action</Label>
                <Select value={updateAction} onValueChange={(value: any) => setUpdateAction(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="restock">
                      <div className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Restock (Add)
                      </div>
                    </SelectItem>
                    <SelectItem value="adjust">
                      <div className="flex items-center gap-2">
                        <Edit className="h-4 w-4" />
                        Adjust (Set)
                      </div>
                    </SelectItem>
                    <SelectItem value="damage">
                      <div className="flex items-center gap-2">
                        <Minus className="h-4 w-4" />
                        Damaged
                      </div>
                    </SelectItem>
                    <SelectItem value="loss">
                      <div className="flex items-center gap-2">
                        <Minus className="h-4 w-4" />
                        Lost
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  placeholder="Enter quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <Label>Reason (Optional)</Label>
                <Input
                  placeholder="Enter reason for stock change"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUpdateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateStock} disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Stock"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Inventory History Dialog */}
        <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Inventory History - {selectedProduct?.name}</DialogTitle>
              <DialogDescription>
                Complete audit trail of stock changes
              </DialogDescription>
            </DialogHeader>

            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Change</TableHead>
                    <TableHead>Before</TableHead>
                    <TableHead>After</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inventoryHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No history found
                      </TableCell>
                    </TableRow>
                  ) : (
                    inventoryHistory.map(item => (
                      <TableRow key={item.id}>
                        <TableCell className="text-sm">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.action}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={item.quantityChanged > 0 ? "text-green-600" : "text-red-600"}>
                            {item.quantityChanged > 0 ? "+" : ""}{item.quantityChanged}
                          </span>
                        </TableCell>
                        <TableCell>{item.stockBefore}</TableCell>
                        <TableCell>{item.stockAfter}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {item.reason || "-"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
