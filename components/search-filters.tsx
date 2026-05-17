"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X, SlidersHorizontal } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";

interface Category {
  id: string;
  name: string;
}

interface SearchFiltersProps {
  categories: Category[];
  onFilterChange: (filters: FilterState) => void;
  initialFilters?: FilterState;
}

export interface FilterState {
  query: string;
  categoryIds: string[];
  minPrice: number;
  maxPrice: number;
  inStock: boolean;
  sortBy: string;
}

const SORT_OPTIONS = [
  { value: "name_asc", label: "Name (A-Z)" },
  { value: "name_desc", label: "Name (Z-A)" },
  { value: "price_asc", label: "Price (Low to High)" },
  { value: "price_desc", label: "Price (High to Low)" },
  { value: "newest", label: "Newest First" },
];

export function SearchFilters({ categories, onFilterChange, initialFilters }: SearchFiltersProps) {
  const [filters, setFilters] = useState<FilterState>(
    initialFilters || {
      query: "",
      categoryIds: [],
      minPrice: 0,
      maxPrice: 100000,
      inStock: false,
      sortBy: "name_asc",
    }
  );

  const [priceRange, setPriceRange] = useState([filters.minPrice, filters.maxPrice]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange(filters);
    }, 500);

    return () => clearTimeout(timer);
  }, [filters]);

  const handleCategoryToggle = (categoryId: string) => {
    setFilters(prev => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter(id => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  const handlePriceChange = (values: number[]) => {
    setPriceRange(values);
    setFilters(prev => ({
      ...prev,
      minPrice: values[0],
      maxPrice: values[1],
    }));
  };

  const handleClearFilters = () => {
    const defaultFilters: FilterState = {
      query: "",
      categoryIds: [],
      minPrice: 0,
      maxPrice: 100000,
      inStock: false,
      sortBy: "name_asc",
    };
    setFilters(defaultFilters);
    setPriceRange([0, 100000]);
  };

  const activeFilterCount = 
    filters.categoryIds.length +
    (filters.inStock ? 1 : 0) +
    (filters.minPrice > 0 || filters.maxPrice < 100000 ? 1 : 0) +
    (filters.query ? 1 : 0);

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          variant="outline"
          className="w-full"
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-2">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Filter Panel */}
      <Card
        className={`glass-card border-0 rounded-2xl sticky top-36 ${
          isOpen ? "block" : "hidden lg:block"
        }`}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary">{activeFilterCount}</Badge>
              )}
            </CardTitle>
            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="text-red-600 hover:text-red-700"
              >
                Clear All
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Search Query */}
          <div className="space-y-2">
            <Label>Search Products</Label>
            <Input
              placeholder="Search by name or description..."
              value={filters.query}
              onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
              className="h-10"
            />
          </div>

          {/* Sort By */}
          <div className="space-y-2">
            <Label>Sort By</Label>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <Label>Categories</Label>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {categories.map(category => (
                <div key={category.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category.id}`}
                    checked={filters.categoryIds.includes(category.id)}
                    onCheckedChange={() => handleCategoryToggle(category.id)}
                  />
                  <label
                    htmlFor={`category-${category.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {category.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="space-y-3">
            <Label>Price Range</Label>
            <div className="px-2">
              <Slider
                min={0}
                max={100000}
                step={1000}
                value={priceRange}
                onValueChange={handlePriceChange}
                className="mb-4"
              />
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{formatCurrency(priceRange[0])}</span>
                <span className="text-muted-foreground">to</span>
                <span className="font-medium">{formatCurrency(priceRange[1])}</span>
              </div>
            </div>
          </div>

          {/* Stock Availability */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="in-stock"
              checked={filters.inStock}
              onCheckedChange={(checked) =>
                setFilters(prev => ({ ...prev, inStock: checked as boolean }))
              }
            />
            <label
              htmlFor="in-stock"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              In Stock Only
            </label>
          </div>

          {/* Active Filters */}
          {activeFilterCount > 0 && (
            <div className="pt-4 border-t">
              <Label className="mb-2 block">Active Filters</Label>
              <div className="flex flex-wrap gap-2">
                {filters.query && (
                  <Badge variant="secondary" className="gap-1">
                    Search: {filters.query}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setFilters(prev => ({ ...prev, query: "" }))}
                    />
                  </Badge>
                )}
                {filters.categoryIds.map(catId => {
                  const category = categories.find(c => c.id === catId);
                  return category ? (
                    <Badge key={catId} variant="secondary" className="gap-1">
                      {category.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleCategoryToggle(catId)}
                      />
                    </Badge>
                  ) : null;
                })}
                {(filters.minPrice > 0 || filters.maxPrice < 100000) && (
                  <Badge variant="secondary" className="gap-1">
                    {formatCurrency(filters.minPrice)} - {formatCurrency(filters.maxPrice)}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => {
                        setPriceRange([0, 100000]);
                        setFilters(prev => ({ ...prev, minPrice: 0, maxPrice: 100000 }));
                      }}
                    />
                  </Badge>
                )}
                {filters.inStock && (
                  <Badge variant="secondary" className="gap-1">
                    In Stock
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => setFilters(prev => ({ ...prev, inStock: false }))}
                    />
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
