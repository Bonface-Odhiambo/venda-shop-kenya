"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "react-use-cart";
import { useIsClient } from "@uidotdev/usehooks";

const FloatingCartDisplayButton = () => {
  const { totalUniqueItems } = useCart();
  const isClient = useIsClient();

  // Prevent hydration mismatch by only rendering on client
  if (!isClient) return null;
  
  if (totalUniqueItems < 1) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 drop-shadow-lg"
      style={{ pointerEvents: "auto" }}
    >
      <Button
        asChild
        variant="outline"
        size="lg"
        className="relative rounded-full border w-14 h-14 p-0"
      >
        <Link href={"/cart"}>
          <ShoppingCart className="h-10 w-10" />
          <Badge className="absolute -top-2 -right-1 h-5 px-1 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
            {totalUniqueItems}
          </Badge>
          <span className="sr-only">Cart</span>
        </Link>
      </Button>
    </div>
  );
};

export default FloatingCartDisplayButton;