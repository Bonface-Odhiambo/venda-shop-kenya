"use client";

import { ClientOnly } from "@/components/client-only";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "react-use-cart";

const CartDisplayButton = () => {
  const { totalUniqueItems } = useCart();

  return (
    <ClientOnly
      fallBack={
        <Button asChild variant="ghost" size="sm" className="relative">
          <Link href={"/cart"}>
            <ShoppingCart className="h-5 w-5" />
            <LoaderCircleIcon className="absolute -top-2 -right-1 h-4 px-1 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center animate-spin"></LoaderCircleIcon>
            Cart
          </Link>
        </Button>
      }
    >
      <Button asChild variant="ghost" size="sm" className="relative">
        <Link href={"/cart"}>
          <ShoppingCart className="h-5 w-5" />
          <Badge className="absolute -top-2 -right-1 h-4 px-1 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
            {totalUniqueItems}
          </Badge>
          Cart
        </Link>
      </Button>
    </ClientOnly>
  );
};

export default CartDisplayButton;
