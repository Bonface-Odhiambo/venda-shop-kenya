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
  Truck,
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

interface DeliveryPerson {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  deliveryPersonStatus: string | null;
  createdAt: Date;
  deliveryPersonLocation: {
    locationName: string;
    latitude: number;
    longitude: number;
  } | null;
  kycDocuments: KYCDocument[];
  _count: {
    orders: number;
  };
}

interface DeliveryManagementProps {
  deliveryPersons: DeliveryPerson[];
}

export function DeliveryManagement({
  deliveryPersons,
}: DeliveryManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedDeliveryPerson, setSelectedDeliveryPerson] =
    useState<DeliveryPerson | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loadingPersonId, setLoadingPersonId] = useState<string | null>(null);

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

  const filteredDeliveryPersons = deliveryPersons.filter((person) => {
    const matchesSearch =
      person.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      person.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || person.deliveryPersonStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (personId: string, newStatus: string) => {
    setLoadingPersonId(personId);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/delivery/status", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ personId, status: newStatus }),
        });

        if (response.ok) {
          toast.success("Delivery person status updated successfully");
          // Refresh the page or update state
          window.location.reload();
        } else {
          toast.error("Failed to update delivery person status");
        }
      } catch (error) {
        console.error("Failed to update delivery person status:", error);
        toast.error("Failed to update delivery person status");
      } finally {
        setLoadingPersonId(null);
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
                placeholder="Search delivery persons by name or email..."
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

      {/* Delivery Persons Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Delivery Persons ({filteredDeliveryPersons.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Delivery Person</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeliveryPersons.map((person) => (
                <TableRow key={person.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{person.name}</div>
                      <div className="text-sm text-gray-500">
                        {person.email}
                      </div>
                      {person.phoneNumber && (
                        <div className="text-sm text-gray-500">
                          {person.phoneNumber}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {person.deliveryPersonLocation ? (
                      <div className="flex items-center space-x-1 text-sm">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>
                          {person.deliveryPersonLocation.locationName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-500">No location set</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge
                        className={getStatusColor(person.deliveryPersonStatus)}
                      >
                        {person.deliveryPersonStatus || "Unknown"}
                      </Badge>
                      {person.kycDocuments.length > 0 && (
                        <div className="flex items-center gap-1 text-xs text-blue-600">
                          <FileText className="h-3 w-3" />
                          <span>{person.kycDocuments.length} docs</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1 text-sm">
                      <Truck className="h-3 w-3" />
                      <span>{person._count.orders} deliveries</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(person.createdAt), {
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
                            onClick={() => setSelectedDeliveryPerson(person)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delivery Person Details</DialogTitle>
                            <DialogDescription>
                              Detailed information about {person.name}
                            </DialogDescription>
                          </DialogHeader>
                          {selectedDeliveryPerson && (
                            <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                              <div>
                                <h4 className="font-medium">
                                  Contact Information
                                </h4>
                                <p>Email: {selectedDeliveryPerson.email}</p>
                                <p>
                                  Phone:{" "}
                                  {selectedDeliveryPerson.phoneNumber ||
                                    "Not provided"}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-medium">
                                  Location Information
                                </h4>
                                {selectedDeliveryPerson.deliveryPersonLocation ? (
                                  <div>
                                    <p>
                                      Location:{" "}
                                      {
                                        selectedDeliveryPerson
                                          .deliveryPersonLocation.locationName
                                      }
                                    </p>
                                    <p>
                                      Coordinates:{" "}
                                      {
                                        selectedDeliveryPerson
                                          .deliveryPersonLocation.latitude
                                      }
                                      ,{" "}
                                      {
                                        selectedDeliveryPerson
                                          .deliveryPersonLocation.longitude
                                      }
                                    </p>
                                  </div>
                                ) : (
                                  <p>No location information provided</p>
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium">Performance</h4>
                                <p>
                                  Total Deliveries:{" "}
                                  {selectedDeliveryPerson._count.orders}
                                </p>
                              </div>
                              
                              {/* KYC Documents Section */}
                              <div className="pt-4 border-t">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                  <FileText className="h-4 w-4" />
                                  KYC Documents ({selectedDeliveryPerson.kycDocuments.length})
                                </h4>
                                {selectedDeliveryPerson.kycDocuments.length > 0 ? (
                                  <DocumentViewer documents={selectedDeliveryPerson.kycDocuments} />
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

                      {person.deliveryPersonStatus === "PENDING" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(person.id, "APPROVED")
                            }
                            disabled={loadingPersonId === person.id}
                            className="text-green-600 border-green-600 hover:bg-green-50"
                          >
                            {loadingPersonId === person.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(person.id, "REJECTED")
                            }
                            disabled={loadingPersonId === person.id}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            {loadingPersonId === person.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <XCircle className="h-4 w-4" />
                            )}
                          </Button>
                        </>
                      )}

                      {person.deliveryPersonStatus === "APPROVED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(person.id, "SUSPENDED")
                          }
                          disabled={loadingPersonId === person.id}
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          {loadingPersonId === person.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Suspend"
                          )}
                        </Button>
                      )}

                      {person.deliveryPersonStatus === "SUSPENDED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleStatusChange(person.id, "APPROVED")
                          }
                          disabled={loadingPersonId === person.id}
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          {loadingPersonId === person.id ? (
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
