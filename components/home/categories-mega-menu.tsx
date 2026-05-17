"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { 
  ChevronRight, 
  LayoutGrid,
  Smartphone,
  Tv,
  Refrigerator,
  Heart,
  Home,
  Shirt,
  Laptop,
  Gamepad2,
  ShoppingCart,
  Baby,
  MoreHorizontal,
  Package,
  Menu,
  X
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  count: number;
}

interface CategoriesMegaMenuProps {
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (categoryId: string) => void;
}

const VISIBLE_CATEGORIES_COUNT = 8;

// Icon mapping for categories
const getCategoryIcon = (categoryName: string) => {
  const name = categoryName.toLowerCase();
  
  if (name.includes('phone') || name.includes('tablet') || name.includes('mobile')) {
    return Smartphone;
  }
  if (name.includes('tv') || name.includes('audio') || name.includes('television')) {
    return Tv;
  }
  if (name.includes('appliance') || name.includes('fridge') || name.includes('kitchen')) {
    return Refrigerator;
  }
  if (name.includes('health') || name.includes('beauty') || name.includes('care')) {
    return Heart;
  }
  if (name.includes('home') || name.includes('office') || name.includes('furniture')) {
    return Home;
  }
  if (name.includes('fashion') || name.includes('clothing') || name.includes('apparel')) {
    return Shirt;
  }
  if (name.includes('computing') || name.includes('computer') || name.includes('laptop')) {
    return Laptop;
  }
  if (name.includes('gaming') || name.includes('game')) {
    return Gamepad2;
  }
  if (name.includes('supermarket') || name.includes('grocery') || name.includes('food')) {
    return ShoppingCart;
  }
  if (name.includes('baby') || name.includes('kids') || name.includes('children')) {
    return Baby;
  }
  
  return Package; // Default icon
};

export function CategoriesMegaMenu({
  categories,
  selectedCategory,
  onCategoryChange,
}: CategoriesMegaMenuProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [showOtherCategories, setShowOtherCategories] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleCategories = categories.slice(0, VISIBLE_CATEGORIES_COUNT);
  const otherCategories = categories.slice(VISIBLE_CATEGORIES_COUNT);
  const hasOtherCategories = otherCategories.length > 0;

  const handleCategorySelect = (categoryId: string) => {
    onCategoryChange(categoryId);
    setMobileMenuOpen(false);
  };

  const CategoryList = () => (
    <>
      {/* Main Visible Categories */}
      {visibleCategories.map((category) => {
        const CategoryIcon = getCategoryIcon(category.name);
        return (
          <div
            key={category.id}
            className="relative"
            onMouseEnter={() => setHoveredCategory(category.id)}
            onMouseLeave={() => setHoveredCategory(null)}
          >
            <button
              onClick={() => handleCategorySelect(category.id)}
              className={`w-full text-left px-4 py-3.5 rounded-lg transition-all duration-200 flex items-center gap-3 group ${
                selectedCategory === category.id
                  ? "bg-primary/10 text-primary font-semibold shadow-sm"
                  : "hover:bg-gray-50 text-gray-700"
              }`}
            >
              <CategoryIcon className="w-5 h-5 shrink-0" />
              <span className="truncate text-sm flex-1">{category.name}</span>
              <div className="flex items-center gap-2">
                <Badge
                  variant={selectedCategory === category.id ? "default" : "secondary"}
                  className="shrink-0 text-xs"
                >
                  {category.count}
                </Badge>
                <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>

            {/* Subcategories Panel (desktop only) */}
            {hoveredCategory === category.id && (
              <div className="absolute left-full top-0 ml-2 w-[600px] bg-white shadow-2xl rounded-xl border border-gray-200 p-6 z-50 hidden lg:block">
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 uppercase text-xs tracking-wide">
                      Popular in {category.name}
                    </h4>
                    <ul className="space-y-2">
                      <li>
                        <a href="#" className="text-sm text-gray-600 hover:text-primary transition-colors">
                          View All {category.name}
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 uppercase text-xs tracking-wide">
                      Best Sellers
                    </h4>
                    <ul className="space-y-2">
                      <li>
                        <a href="#" className="text-sm text-gray-600 hover:text-primary transition-colors">
                          Top Rated
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 mb-3 uppercase text-xs tracking-wide">
                      Brands
                    </h4>
                    <ul className="space-y-2">
                      <li>
                        <a href="#" className="text-sm text-gray-600 hover:text-primary transition-colors">
                          Featured Brands
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Other Categories Button */}
      {hasOtherCategories && (
        <div
          className="relative"
          onMouseEnter={() => setShowOtherCategories(true)}
          onMouseLeave={() => setShowOtherCategories(false)}
        >
          <button
            className="w-full text-left px-4 py-3.5 rounded-lg transition-all duration-200 flex items-center gap-3 group hover:bg-gray-50 text-gray-700 border-t border-gray-100 mt-2 pt-4"
          >
            <MoreHorizontal className="w-5 h-5 shrink-0" />
            <span className="truncate text-sm flex-1 font-medium">Other Categories</span>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Other Categories Panel (desktop only) */}
          {showOtherCategories && (
            <div className="absolute left-full top-0 ml-2 w-[600px] bg-white shadow-2xl rounded-xl border border-gray-200 p-6 z-50 hidden lg:block">
              <h4 className="font-bold text-gray-900 mb-4 text-lg">All Categories</h4>
              <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto">
                {otherCategories.map((category) => {
                  const CategoryIcon = getCategoryIcon(category.name);
                  return (
                    <button
                      key={category.id}
                      onClick={() => {
                        handleCategorySelect(category.id);
                        setShowOtherCategories(false);
                      }}
                      className={`text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 group ${
                        selectedCategory === category.id
                          ? "bg-primary/10 text-primary font-semibold"
                          : "hover:bg-gray-50 text-gray-700"
                      }`}
                    >
                      <CategoryIcon className="w-5 h-5 shrink-0" />
                      <span className="truncate text-sm flex-1">{category.name}</span>
                      <Badge
                        variant={selectedCategory === category.id ? "default" : "secondary"}
                        className="shrink-0 text-xs"
                      >
                        {category.count}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile Hamburger Button - Shows on mobile, hidden on desktop */}
      <div className="lg:hidden mb-4">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start gap-2 h-12 text-base font-semibold shadow-sm"
            >
              <Menu className="w-5 h-5" />
              <span>Categories</span>
              <Badge variant="secondary" className="ml-auto">
                {categories.length}
              </Badge>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] sm:w-[400px] p-0">
            <SheetHeader className="bg-primary text-white px-6 py-4">
              <SheetTitle className="text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5" />
                Categories
              </SheetTitle>
            </SheetHeader>
            <div className="p-3 overflow-y-auto max-h-[calc(100vh-80px)]">
              <CategoryList />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <Card className="hidden lg:block bg-white border-0 shadow-lg overflow-visible rounded-xl relative">
        <div className="bg-primary text-white px-5 py-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <LayoutGrid className="w-5 h-5" />
            Categories
          </h3>
        </div>
        <div className="p-3">
          <CategoryList />
        </div>
      </Card>
    </>
  );
}
