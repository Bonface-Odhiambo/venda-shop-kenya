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
  Eye,
  Search,
  Phone,
  Mail,
  User,
  Store,
  Truck,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Settings,
  UserPlus,
  Shield,
  Loader2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  emailVerified: boolean;
  createdAt: Date;
  storeName: string | null;
  sellerStatus: string | null;
  deliveryPersonStatus: string | null;
  sellerLocation: {
    locationName: string;
  } | null;
  deliveryPersonLocation: {
    locationName: string;
  } | null;
  _count: {
    orders: number;
    products: number;
  };
}

interface UserDataManagementProps {
  users: User[];
}

export function UserDataManagement({ users }: UserDataManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isPending, startTransition] = useTransition();
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800";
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

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phoneNumber && user.phoneNumber.includes(searchTerm)) ||
      (user.storeName &&
        user.storeName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoadingUserId(userId);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/users/role", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, role: newRole }),
        });

        if (response.ok) {
          const result = await response.json();
          toast.success(result.message || "User role updated successfully");
          // Refresh the page or update state
          window.location.reload();
        } else {
          const error = await response.json();
          toast.error(error.error || "Failed to update user role");
        }
      } catch (error) {
        console.error("Failed to update user role:", error);
        toast.error("Failed to update user role. Please try again.");
      } finally {
        setLoadingUserId(null);
      }
    });
  };

  const exportUserData = () => {
    const csvData = filteredUsers.map((user) => ({
      Name: user.name,
      Email: user.email,
      Phone: user.phoneNumber || "N/A",
      Role: user.role,
      "Store Name": user.storeName || "N/A",
      "Email Verified": user.emailVerified ? "Yes" : "No",
      Status:
        user.role === "SELLER"
          ? user.sellerStatus
          : user.role === "DELIVERY_PERSON"
          ? user.deliveryPersonStatus
          : "N/A",
      Orders: user._count.orders,
      Products: user._count.products,
      Joined: new Date(user.createdAt).toLocaleDateString(),
    }));

    const csv = [
      Object.keys(csvData[0]).join(","),
      ...csvData.map((row) => Object.values(row).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users-data-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
                placeholder="Search users by name, email, phone, or store name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="BUYER">Buyers</SelectItem>
                <SelectItem value="SELLER">Sellers</SelectItem>
                <SelectItem value="DELIVERY_PERSON">
                  Delivery Persons
                </SelectItem>
                <SelectItem value="ADMIN">Admins</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={exportUserData} variant="outline">
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>Users ({filteredUsers.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Role & Status</TableHead>
                <TableHead>Business Info</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-48">Management Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          {user.emailVerified ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <XCircle className="h-3 w-3 text-red-500" />
                          )}
                          <span>
                            {user.emailVerified ? "Verified" : "Not verified"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-1 text-sm">
                        <Mail className="h-3 w-3" />
                        <span>{user.email}</span>
                      </div>
                      {user.phoneNumber && (
                        <div className="flex items-center space-x-1 text-sm">
                          <Phone className="h-3 w-3" />
                          <span>{user.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge className={getRoleColor(user.role)}>
                        {user.role.replace("_", " ")}
                      </Badge>
                      {(user.sellerStatus || user.deliveryPersonStatus) && (
                        <Badge
                          className={getStatusColor(
                            user.sellerStatus || user.deliveryPersonStatus
                          )}
                        >
                          {user.sellerStatus || user.deliveryPersonStatus}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {user.storeName && (
                        <div className="flex items-center space-x-1 text-sm">
                          <Store className="h-3 w-3" />
                          <span>{user.storeName}</span>
                        </div>
                      )}
                      {user.sellerLocation && (
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <MapPin className="h-3 w-3" />
                          <span>{user.sellerLocation.locationName}</span>
                        </div>
                      )}
                      {user.deliveryPersonLocation && (
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Truck className="h-3 w-3" />
                          <span>
                            {user.deliveryPersonLocation.locationName}
                          </span>
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <div>{user._count.orders} orders</div>
                      <div>{user._count.products} products</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(user.createdAt), {
                        addSuffix: true,
                      })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col space-y-2">
                      {/* View Details Dialog */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedUser(user)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>User Details</DialogTitle>
                            <DialogDescription>
                              Complete user information and activity
                            </DialogDescription>
                          </DialogHeader>
                          {selectedUser && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <h4 className="font-medium mb-2">
                                    Personal Information
                                  </h4>
                                  <div className="space-y-1 text-sm">
                                    <p>
                                      <strong>Name:</strong> {selectedUser.name}
                                    </p>
                                    <p>
                                      <strong>Email:</strong>{" "}
                                      {selectedUser.email}
                                    </p>
                                    <p>
                                      <strong>Phone:</strong>{" "}
                                      {selectedUser.phoneNumber ||
                                        "Not provided"}
                                    </p>
                                    <p>
                                      <strong>Email Verified:</strong>{" "}
                                      {selectedUser.emailVerified
                                        ? "Yes"
                                        : "No"}
                                    </p>
                                    <p>
                                      <strong>Role:</strong>{" "}
                                      {selectedUser.role.replace("_", " ")}
                                    </p>
                                  </div>
                                </div>
                                <div>
                                  <h4 className="font-medium mb-2">
                                    Account Information
                                  </h4>
                                  <div className="space-y-1 text-sm">
                                    <p>
                                      <strong>User ID:</strong>{" "}
                                      {selectedUser.id}
                                    </p>
                                    <p>
                                      <strong>Joined:</strong>{" "}
                                      {new Date(
                                        selectedUser.createdAt
                                      ).toLocaleDateString()}
                                    </p>
                                    {selectedUser.sellerStatus && (
                                      <p>
                                        <strong>Seller Status:</strong>{" "}
                                        {selectedUser.sellerStatus}
                                      </p>
                                    )}
                                    {selectedUser.deliveryPersonStatus && (
                                      <p>
                                        <strong>Delivery Status:</strong>{" "}
                                        {selectedUser.deliveryPersonStatus}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {(selectedUser.storeName ||
                                selectedUser.sellerLocation ||
                                selectedUser.deliveryPersonLocation) && (
                                <div>
                                  <h4 className="font-medium mb-2">
                                    Business Information
                                  </h4>
                                  <div className="space-y-1 text-sm">
                                    {selectedUser.storeName && (
                                      <p>
                                        <strong>Store Name:</strong>{" "}
                                        {selectedUser.storeName}
                                      </p>
                                    )}
                                    {selectedUser.sellerLocation && (
                                      <p>
                                        <strong>Seller Location:</strong>{" "}
                                        {
                                          selectedUser.sellerLocation
                                            .locationName
                                        }
                                      </p>
                                    )}
                                    {selectedUser.deliveryPersonLocation && (
                                      <p>
                                        <strong>Delivery Location:</strong>{" "}
                                        {
                                          selectedUser.deliveryPersonLocation
                                            .locationName
                                        }
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div>
                                <h4 className="font-medium mb-2">
                                  Activity Summary
                                </h4>
                                <div className="space-y-1 text-sm">
                                  <p>
                                    <strong>Total Orders:</strong>{" "}
                                    {selectedUser._count.orders}
                                  </p>
                                  <p>
                                    <strong>Total Products:</strong>{" "}
                                    {selectedUser._count.products}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>

                      {/* Role Management */}
                      {user.role !== "ADMIN" && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-blue-600 border-blue-600 hover:bg-blue-50"
                            >
                              <Settings className="h-4 w-4 mr-1" />
                              Change Role
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Change User Role</DialogTitle>
                              <DialogDescription>
                                Change the role for {user.name}. This action
                                will affect their access permissions.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <p className="text-sm text-gray-600 mb-3">
                                  Current role:{" "}
                                  <strong>{user.role.replace("_", " ")}</strong>
                                </p>
                                <div className="space-y-2">
                                  <Button
                                    onClick={() =>
                                      handleRoleChange(user.id, "BUYER")
                                    }
                                    variant="outline"
                                    className="w-full justify-start"
                                    disabled={
                                      user.role === "BUYER" ||
                                      loadingUserId === user.id
                                    }
                                  >
                                    {loadingUserId === user.id ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <User className="h-4 w-4 mr-2" />
                                    )}
                                    Set as Buyer
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      handleRoleChange(user.id, "SELLER")
                                    }
                                    variant="outline"
                                    className="w-full justify-start"
                                    disabled={
                                      user.role === "SELLER" ||
                                      loadingUserId === user.id
                                    }
                                  >
                                    {loadingUserId === user.id ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <Store className="h-4 w-4 mr-2" />
                                    )}
                                    Set as Seller
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      handleRoleChange(
                                        user.id,
                                        "DELIVERY_PERSON"
                                      )
                                    }
                                    variant="outline"
                                    className="w-full justify-start"
                                    disabled={
                                      user.role === "DELIVERY_PERSON" ||
                                      loadingUserId === user.id
                                    }
                                  >
                                    {loadingUserId === user.id ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <Truck className="h-4 w-4 mr-2" />
                                    )}
                                    Set as Delivery Person
                                  </Button>
                                  <Button
                                    onClick={() => {
                                      if (
                                        confirm(
                                          `Are you sure you want to promote ${user.name} to Admin? This will give them full access to the admin panel.`
                                        )
                                      ) {
                                        handleRoleChange(user.id, "ADMIN");
                                      }
                                    }}
                                    variant="outline"
                                    className="w-full justify-start text-purple-600 border-purple-600 hover:bg-purple-50"
                                    disabled={loadingUserId === user.id}
                                  >
                                    {loadingUserId === user.id ? (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                      <Shield className="h-4 w-4 mr-2" />
                                    )}
                                    Promote to Admin
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}

                      {/* Contact Actions */}
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const params = new URLSearchParams({
                              to: user.email,
                              name: user.name,
                            });
                            window.location.href = `/admin/send-email?${params.toString()}`;
                          }}
                          title="Send Email"
                        >
                          <Mail className="h-4 w-4" />
                        </Button>
                        {user.phoneNumber && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              window.open(`tel:${user.phoneNumber}`)
                            }
                            title="Call Phone"
                          >
                            <Phone className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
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
