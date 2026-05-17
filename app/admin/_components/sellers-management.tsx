"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CheckCircle,
  XCircle,
  Eye,
  Search,
  MapPin,
  Store,
  ShoppingBag,
  Loader2,
  FileText,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { DocumentViewer } from "@/components/document-viewer";

interface KYCDocument {
  id: string;
  url: string;
  name: string;
  title: string | null;
  sizeBytes: number;
  uploadedAt: Date;
}

interface Seller {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  storeName: string | null;
  sellerStatus: string | null;
  createdAt: Date;
  sellerLocation: {
    locationName: string;
    latitude: number;
    longitude: number;
  } | null;
  kycDocuments: KYCDocument[];
  _count: {
    products: number;
    orders: number;
  };
}

interface SellersManagementProps {
  sellers: Seller[];
}

export function SellersManagement({ sellers }: SellersManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loadingSellerId, setLoadingSellerId] = useState<string | null>(null);

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "SUSPENDED":
        return "bg-red-100 text-red-800";
      case "REJECTED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredSellers = sellers.filter((seller) => {
    const matchesSearch =
      seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (seller.storeName &&
        seller.storeName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || seller.sellerStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (sellerId: string, newStatus: string) => {
    setLoadingSellerId(sellerId);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/sellers/status", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sellerId, status: newStatus }),
        });

        if (response.ok) {
          toast.success("Seller status updated successfully");
          // Refresh the page or update state
          window.location.reload();
        } else {
          toast.error("Failed to update seller status");
        }
      } catch (error) {
        console.error("Failed to update seller status:", error);
        toast.error("Failed to update seller status");
      } finally {
        setLoadingSellerId(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search sellers by name, email, or store name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Sellers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Sellers ({filteredSellers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seller</TableHead>
                <TableHead>Store Info</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSellers.map((seller) => (
                <TableRow key={seller.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{seller.name}</div>
                      <div className="text-sm text-gray-500">
                        {seller.email}
                      </div>
                      {seller.phoneNumber && (
                        <div className="text-sm text-gray-500">
                          {seller.phoneNumber}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="flex items-center space-x-1">
                        <Store className="h-4 w-4 text-gray-400" />
                        <span className="font-medium">
                          {seller.storeName || "No store name"}
                        </span>
                      </div>
                      {seller.sellerLocation && (
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <MapPin className="h-3 w-3" />
                          <span>{seller.sellerLocation.locationName}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge className={getStatusColor(seller.sellerStatus)}>
                        {seller.sellerStatus || "Unknown"}
                      </Badge>
                      {seller.kycDocuments.length > 0 && (
                        <div className="flex items-center gap-1 text-xs text-blue-600">
                          <FileText className="h-3 w-3" />
                          <span>{seller.kycDocuments.length} docs</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1 text-sm">
                        <ShoppingBag className="h-3 w-3" />
                        <span>{seller._count.products} products</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {seller._count.orders} orders
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(seller.createdAt), {
                        addSuffix: true,
                      })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedSeller(seller)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Seller Details</DialogTitle>
                            <DialogDescription>
                              Detailed information about {seller.name}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedSeller && (
                            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                              <div>
                                <h4 className="font-medium">
                                  Contact Information
                                </h4>
                                <p>Email: {selectedSeller.email}</p>
                                <p>
                                  Phone:{" "}
                                  {selectedSeller.phoneNumber || "Not provided"}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-medium">
                                  Store Information
                                </h4>
                                <p>
                                  Store Name:{" "}
                                  {selectedSeller.storeName || "Not provided"}
                                </p>
                                {selectedSeller.sellerLocation && (
                                  <p>
                                    Location:{" "}
                                    {selectedSeller.sellerLocation.locationName}
                                  </p>
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium">Statistics</h4>
                                <p>
                                  Products: {selectedSeller._count.products}
                                </p>
                                <p>Orders: {selectedSeller._count.orders}</p>
                              </div>
                              
                              {/* KYC Documents Section */}
                              <div className="pt-4 border-t">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  KYC Documents ({selectedSeller.kycDocuments.length})
                                </h4>
                                {selectedSeller.kycDocuments.length > 0 ? (
                                  <DocumentViewer documents={selectedSeller.kycDocuments} />
                                ) : (
                                  <div className="text-center py-6 bg-gray-50 rounded-lg">
                                    <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                                    <p className="text-sm text-gray-500">
                                      No KYC documents uploaded
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      {seller.sellerStatus === "PENDING" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(seller.id, "APPROVED")
                            }
                            disabled={loadingSellerId === seller.id}
                            className="text-green-600 border-green-600 hover:bg-green-50"
                          >
                            {loadingSellerId === seller.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(seller.id, "REJECTED")
                            }
                            disabled={loadingSellerId === seller.id}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            {loadingSellerId === seller.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                          </Button>
                        </>
                      )}

                      {seller.sellerStatus === "APPROVED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(seller.id, "SUSPENDED")
                          }
                          disabled={loadingSellerId === seller.id}
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          {loadingSellerId === seller.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Suspend"
                          )}
                        </Button>
                      )}

                      {seller.sellerStatus === "SUSPENDED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(seller.id, "APPROVED")
                          }
                          disabled={loadingSellerId === seller.id}
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          {loadingSellerId === seller.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Reactivate"
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
