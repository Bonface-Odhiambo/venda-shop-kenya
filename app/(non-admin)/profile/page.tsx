import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Calendar, User as UserIcon } from "lucide-react";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?next=/profile");
  }

  const user = session.user;
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : user.email?.[0]?.toUpperCase() || "U";

  const getRoleBadge = () => {
    switch (user.role) {
      case "ADMIN":
        return <Badge variant="destructive">Admin</Badge>;
      case "SELLER":
        return <Badge className="bg-blue-500">Seller</Badge>;
      case "DELIVERY_PERSON":
        return <Badge variant="secondary">Delivery Person</Badge>;
      default:
        return <Badge variant="outline">Buyer</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <p className="text-muted-foreground mt-2">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid gap-6">
          {/* Profile Overview Card */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Your personal information and account details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start space-x-6">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                  <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-2xl font-bold">{user.name || "User"}</h2>
                      {getRoleBadge()}
                    </div>
                    <p className="text-muted-foreground">{user.email}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{user.email}</span>
                    </div>
                    {user.phoneNumber && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{user.phoneNumber}</span>
                      </div>
                    )}
                    <div className="flex items-center space-x-2 text-sm">
                      <UserIcon className="h-4 w-4 text-muted-foreground" />
                      <span>Role: {user.role}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Joined {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <Button variant="outline" className="mt-4">
                    Edit Profile
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seller Information (if applicable) */}
          {user.role === "SELLER" && (
            <Card>
              <CardHeader>
                <CardTitle>Seller Information</CardTitle>
                <CardDescription>
                  Your seller account details and status
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {user.storeName && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Store Name
                    </label>
                    <p className="text-lg font-semibold">{user.storeName}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Seller Status
                  </label>
                  <div className="mt-1">
                    {user.sellerStatus === "APPROVED" && (
                      <Badge className="bg-green-500">Approved</Badge>
                    )}
                    {user.sellerStatus === "PENDING" && (
                      <Badge variant="secondary">Pending Approval</Badge>
                    )}
                    {user.sellerStatus === "SUSPENDED" && (
                      <Badge variant="destructive">Suspended</Badge>
                    )}
                  </div>
                </div>
                {("payoutMethod" in user && (user as any).payoutMethod) && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Payout Method
                    </label>
                    <p className="text-lg">
                      {(user as any).payoutMethod === "MPESA_PAYBILL"
                        ? "M-Pesa Paybill"
                        : "M-Pesa Till"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Account Security */}
          <Card>
            <CardHeader>
              <CardTitle>Account Security</CardTitle>
              <CardDescription>
                Manage your password and security settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Password</p>
                  <p className="text-sm text-muted-foreground">
                    Last changed: Never
                  </p>
                </div>
                <Button variant="outline">Change Password</Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Email Verification</p>
                  <p className="text-sm text-muted-foreground">
                    {user.emailVerified ? "Verified ✓" : "Not verified"}
                  </p>
                </div>
                {!user.emailVerified && (
                  <Button variant="outline">Verify Email</Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
