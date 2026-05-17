"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  className?: string;
  size?: "sm" | "default" | "lg";
}

export function WishlistButton({ productId, className, size = "default" }: WishlistButtonProps) {
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  // Check if product is in wishlist on mount
  useEffect(() => {
    if (session?.user && !isPending) {
      checkWishlistStatus();
    }
  }, [session?.user, productId, isPending]);

  const checkWishlistStatus = async () => {
    try {
      const response = await fetch("/api/wishlist");
      if (response.ok) {
        const data = await response.json();
        const inWishlist = data.wishlist?.some((item: any) => item.productId === productId);
        setIsInWishlist(inWishlist);
      }
    } catch (error) {
      console.error("Error checking wishlist:", error);
    }
  };

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session?.user) {
      toast.error("Please login to add items to your wishlist");
      return;
    }

    setIsLoading(true);

    try {
      if (isInWishlist) {
        // Remove from wishlist
        const response = await fetch(`/api/wishlist?productId=${productId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setIsInWishlist(false);
          toast.success("Removed from wishlist");
        } else {
          const data = await response.json();
          toast.error(data.error || "Failed to remove from wishlist");
        }
      } else {
        // Add to wishlist
        const response = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ productId }),
        });

        if (response.ok) {
          setIsInWishlist(true);
          toast.success("Added to wishlist");
        } else {
          const data = await response.json();
          toast.error(data.error || "Failed to add to wishlist");
        }
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const iconSize = size === "sm" ? "h-4 w-4" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <Button
      variant="ghost"
      size={size === "sm" ? "sm" : "icon"}
      onClick={handleToggleWishlist}
      disabled={isLoading}
      className={cn(
        "rounded-full transition-all duration-200",
        isInWishlist
          ? "text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100"
          : "text-gray-400 hover:text-red-500 bg-white/80 hover:bg-white",
        className
      )}
      title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart
        className={cn(iconSize, isInWishlist && "fill-current")}
      />
    </Button>
  );
}
