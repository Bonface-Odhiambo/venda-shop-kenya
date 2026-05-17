"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import {
  Handshake,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  Settings,
  Store,
  TruckIcon,
  User,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

function NavigationMenuContent({ onLinkClick }: { onLinkClick: () => void }) {
  const session = authClient.useSession();

  // Handle session errors gracefully
  if (session.error) {
    console.error("Navigation session error:", session.error);
  }

  // Default navigation items shown during loading or errors
  const defaultNav = (
    <>
      <Link
        href="/"
        onClick={onLinkClick}
        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Home className="h-4 w-4" />
        All Products
      </Link>
      <Link
        href="/become-seller"
        onClick={onLinkClick}
        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Store className="h-4 w-4" />
        Become a Seller
      </Link>
    </>
  );

  // Show default nav during loading or errors
  if (session.isPending || session.error || !session.data?.user) {
    return defaultNav;
  }

  const userRole = session.data.user.role;
  const deliveryPersonStatus = session.data.user.deliveryPersonStatus;
  const sellerStatus = session.data.user.sellerStatus;

  return (
    <>
      <Link
        href="/"
        onClick={onLinkClick}
        className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Home className="h-4 w-4" />
        All Products
      </Link>

      {/* Delivery Partner Dashboard Link */}
      {userRole === "DELIVERY_PERSON" && deliveryPersonStatus === "APPROVED" && (
        <Link
          href="/delivery-partner"
          onClick={onLinkClick}
          className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <TruckIcon className="h-4 w-4" />
          My Delivery Dashboard
        </Link>
      )}

      {/* Seller Dashboard Link */}
      {userRole === "SELLER" && (
        <Link
          href={sellerStatus ? "/seller" : "/become-seller"}
          onClick={onLinkClick}
          className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Store className="h-4 w-4" />
          {sellerStatus ? "My Seller Dashboard" : "Become a Seller"}
        </Link>
      )}

      {/* For buyers or users without specific roles */}
      {userRole === "BUYER" && (
        <Link
          href="/become-seller"
          onClick={onLinkClick}
          className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Store className="h-4 w-4" />
          Become a Seller
        </Link>
      )}
    </>
  );
}

export default function NavigationMenu() {
  const [open, setOpen] = useState(false);

  const handleLinkClick = () => {
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
          <Menu className="h-4 w-4" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-[320px] p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-left text-lg font-semibold">
            Venda Shop
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {/* Main Navigation */}
          <nav className="flex-1 px-4 py-6">
            <div className="space-y-1">
              <NavigationMenuContent onLinkClick={handleLinkClick} />

              <Link
                href="/request-deal"
                onClick={handleLinkClick}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <Handshake className="h-4 w-4" />
                Request a Deal
              </Link>

              <Link
                href="/become-delivery-person"
                onClick={handleLinkClick}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <TruckIcon className="h-4 w-4" />
                Become Delivery Partner
              </Link>
            </div>

            <Separator className="my-6" />

            {/* Secondary Navigation */}
            <div className="space-y-1">
              <Link
                href="/profile"
                onClick={handleLinkClick}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <User className="h-4 w-4" />
                Profile
              </Link>

              <Link
                href="/settings"
                onClick={handleLinkClick}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <Settings className="h-4 w-4" />
                Settings
              </Link>

              <Link
                href="/help"
                onClick={handleLinkClick}
                className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <HelpCircle className="h-4 w-4" />
                Help & Support
              </Link>
            </div>
          </nav>

          {/* Footer Actions */}
          <div className="border-t p-4">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-3 py-2.5 h-auto font-medium"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
