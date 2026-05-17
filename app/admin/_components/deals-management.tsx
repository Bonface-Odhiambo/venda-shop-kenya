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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Eye,
  Search,
  Handshake,
  Store,
  User,
  Phone,
  Mail,
  Loader2,
  Trash2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface DealRequest {
  id: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
    role: string;
    storeName: string | null;
  };
}

interface DealsManagementProps {
  dealRequests: DealRequest[];
}

export function DealsManagement({ dealRequests }: DealsManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDeal, setSelectedDeal] = useState<DealRequest | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loadingDealId, setLoadingDealId] = useState<string | null>(null);

  const filteredDeals = dealRequests.filter(
    (deal) =>
      deal.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      deal.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (deal.user.storeName &&
        deal.user.storeName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDeleteDeal = async (dealId: string) => {
    setLoadingDealId(dealId);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/deals", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dealId }),
        });

        if (response.ok) {
          toast.success("Deal request deleted successfully");
          window.location.reload();
        } else {
          toast.error("Failed to delete deal request");
        }
      } catch (error) {
        console.error("Failed to delete deal request:", error);
        toast.error("Failed to delete deal request");
      } finally {
        setLoadingDealId(null);
      }
    });
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "SELLER":
        return "bg-blue-100 text-blue-800";
      case "DELIVERY_PERSON":
        return "bg-green-100 text-green-800";
      case "BUYER":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search deal requests by name, email, or message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Deal Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Handshake className="h-5 w-5" />
            <span>Deal Requests ({filteredDeals.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Requester</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Request Preview</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeals.map((deal) => (
                <TableRow key={deal.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{deal.user.name}</div>
                      {deal.user.storeName && (
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Store className="h-3 w-3" />
                          <span>{deal.user.storeName}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(deal.user.role)}>
                      {deal.user.role.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1 text-sm">
                        <Mail className="h-3 w-3" />
                        <span>{deal.user.email}</span>
                      </div>
                      {deal.user.phoneNumber && (
                        <div className="flex items-center space-x-1 text-sm">
                          <Phone className="h-3 w-3" />
                          <span>{deal.user.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs">
                      <p className="text-sm text-gray-600 truncate">
                        {deal.message.length > 100
                          ? `${deal.message.substring(0, 100)}...`
                          : deal.message}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(deal.createdAt), {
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
                            onClick={() => setSelectedDeal(deal)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Deal Request Details</DialogTitle>
                            <DialogDescription>
                              Full details of the partnership request
                            </DialogDescription>
                          </DialogHeader>
                          {selectedDeal && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-medium mb-2">
                                    Requester Information
                                  </h4>
                                  <div className="space-y-1">
                                    <p>
                                      <strong>Name:</strong>{" "}
                                      {selectedDeal.user.name}
                                    </p>
                                    <p>
                                      <strong>Email:</strong>{" "}
                                      {selectedDeal.user.email}
                                    </p>
                                    <p>
                                      <strong>Phone:</strong>{" "}
                                      {selectedDeal.user.phoneNumber ||
                                        "Not provided"}
                                    </p>
                                    <p>
                                      <strong>Role:</strong>{" "}
                                      {selectedDeal.user.role.replace("_", " ")}
                                    </p>
                                    {selectedDeal.user.storeName && (
                                      <p>
                                        <strong>Store:</strong>{" "}
                                        {selectedDeal.user.storeName}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-medium mb-2">
                                    Request Information
                                  </h4>
                                  <div className="space-y-1">
                                    <p>
                                      <strong>Submitted:</strong>{" "}
                                      {new Date(
                                        selectedDeal.createdAt
                                      ).toLocaleDateString()}
                                    </p>
                                    <p>
                                      <strong>Last Updated:</strong>{" "}
                                      {new Date(
                                        selectedDeal.updatedAt
                                      ).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium mb-2">Message</h4>
                                <Textarea
                                  value={selectedDeal.message}
                                  readOnly
                                  className="min-h-32"
                                />
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteDeal(deal.id)}
                        disabled={loadingDealId === deal.id}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        {loadingDealId === deal.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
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
