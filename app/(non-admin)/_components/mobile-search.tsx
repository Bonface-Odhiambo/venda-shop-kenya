"use client";

import { ProductsSearchBar } from "@/app/(non-admin)/_components/products_search-bar";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function MobileSearchDialog() {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const searchQuery = searchParams.get("products_search");
    if (searchQuery) {
      setOpen(false);
    }
  }, [searchParams]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="h-8 w-8 p-0 flex items-center justify-center bg-transparent border-none"
        >
          <Search className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md [&>button]:hidden">
        <DialogTitle className="sr-only">Search Products</DialogTitle>
        <div className="flex items-center space-x-2">
          <ProductsSearchBar />
        </div>
      </DialogContent>
    </Dialog>
  );
}
