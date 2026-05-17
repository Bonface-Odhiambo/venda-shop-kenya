import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  onSearch?: (query: string) => void;
  autoFocus?: boolean;
  className?: string;
}

export function SearchBar({
  onSearch,
  autoFocus = false,
  className = "",
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onSearch?.(searchQuery);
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
        autoFocus={autoFocus}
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
