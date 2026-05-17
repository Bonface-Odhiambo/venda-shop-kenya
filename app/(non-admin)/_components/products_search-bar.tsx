"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";

interface SearchBarProps {
  className?: string;
}

export function ProductsSearchBar({ className = "" }: SearchBarProps) {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("products_search") || ""
  );

  const router = useRouter();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      
      router.push(`/?products_search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className={`relative flex-1 ${className}`}>
      <Input
        type="text"
        placeholder="Search products..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        className="pr-10"
      />
      <Button
        onClick={handleSearch}
        size="sm"
        className="absolute right-0 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
      >
        <Search className="h-4 w-4" />
      </Button>
    </div>
  );
}
