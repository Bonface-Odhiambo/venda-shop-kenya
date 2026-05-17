"use client";

import { Suspense } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Settings, 
  LogOut, 
  ShoppingBag, 
  LayoutDashboard,
  Store,
  Truck,
  Shield
} from "lucide-react";
import Link from "next/link";
import { ClientOnly } from "@/components/client-only";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

function UserButtonContent() {
  const session = authClient.useSession();
  const router = useRouter();

  // Loading state
  if (session.isPending) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  // Error state - log the error and show login/signup instead
  if (session.error) {
    console.error("Session error:", session.error);
    // Fallback to unauthenticated state on error
    return (
      <div className="flex items-center space-x-2">
        <Button variant="ghost" asChild className="hidden sm:inline-flex">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    );
  }

  // Not authenticated state
  if (!session.data?.user) {
    return (
      <div className="flex items-center space-x-2">
        <Button variant="ghost" asChild className="hidden sm:inline-flex">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    );
  }

  // Authenticated state
  const user = session.data.user;
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : user.email?.[0]?.toUpperCase() || "U";

  // Determine dashboard link based on role
  const getDashboardLink = () => {
    switch (user.role) {
      case "ADMIN":
        return { href: "/admin", label: "Admin Dashboard", icon: Shield };
      case "SELLER":
        return { href: "/seller", label: "Seller Dashboard", icon: Store };
      case "DELIVERY_PERSON":
        return { href: "/delivery-partner", label: "Delivery Dashboard", icon: Truck };
      default:
        return null;
    }
  };

  const dashboardLink = getDashboardLink();

  // Get role badge
  const getRoleBadge = () => {
    switch (user.role) {
      case "ADMIN":
        return <Badge variant="destructive" className="text-xs">Admin</Badge>;
      case "SELLER":
        return <Badge variant="default" className="text-xs bg-blue-500">Seller</Badge>;
      case "DELIVERY_PERSON":
        return <Badge variant="secondary" className="text-xs">Delivery</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Buyer</Badge>;
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            toast.success("Logged out successfully");
            // Force a hard reload to clear session state immediately
            window.location.href = "/";
          },
          onError: () => {
            toast.error("Failed to logout");
          },
        },
      });
    } catch (error) {
      toast.error("Failed to logout");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.image || ""} alt={user.name || "User"} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium leading-none">
                {user.name || "User"}
              </p>
              {getRoleBadge()}
            </div>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {/* Dashboard link for non-buyers */}
        {dashboardLink && (
          <>
            <DropdownMenuItem asChild>
              <Link href={dashboardLink.href} className="cursor-pointer">
                <dashboardLink.icon className="mr-2 h-4 w-4" />
                <span>{dashboardLink.label}</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/orders" className="cursor-pointer">
            <ShoppingBag className="mr-2 h-4 w-4" />
            <span>My Orders</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings" className="cursor-pointer">
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer text-red-600"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function UserButton() {
  return (
    <ClientOnly
      fallBack={<Skeleton className="h-8 w-8 rounded-full" />}
    >
      <Suspense fallback={<Skeleton className="h-8 w-8 rounded-full" />}>
        <UserButtonContent />
      </Suspense>
    </ClientOnly>
  );
}