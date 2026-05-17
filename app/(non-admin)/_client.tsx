"use client";

import React, { useState, useMemo } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ChevronLeft, ChevronRight, Handshake, ShoppingCart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { File, Product, ProductCategory } from "@prisma/client";
import { cn } from "@/lib/utils";
import { useIsTouchDevice } from "@/hooks/use-is-touch-device";
import { formatCurrency } from "@/lib/formatters";
import dynamic from "next/dynamic";
import { AddToCartButtonLoading } from "./_components/add-to-cart-button";
import { getProxiedImageUrl } from "@/lib/get-image-url";
import { HeroBanner } from "@/components/home/hero-banner";
import { SidebarPromoCards } from "@/components/home/sidebar-promo-cards";
import { CategoriesMegaMenu } from "@/components/home/categories-mega-menu";

// ...existing code...
const AddToCartButton = dynamic(
  () =>
    import("./_components/add-to-cart-button").then(
      (mod) => mod.AddToCartButton // use the named export
    ),
  {
    ssr: false,
    loading: () => <AddToCartButtonLoading />,
  }
);

const WishlistButton = dynamic(
  () => import("@/components/wishlist-button").then((mod) => mod.WishlistButton),
  {
    ssr: false,
    loading: () => (
      <div className="w-8 h-8 rounded-full bg-white/80 animate-pulse" />
    ),
  }
);
// ...existing code...

type Props = {
  categories: ProductCategory[];
  products: (Product & { category: ProductCategory; images: File[] })[];
  itemsPerPage?: number;
  minOrderAmountWholeSale: number;
  commissionPercentage: number;
};

const ProductsComponent = ({
  categories,
  products,
  itemsPerPage = 12,
  minOrderAmountWholeSale,
  commissionPercentage,
}: Props) => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentImageIndex, setCurrentImageIndex] = useState<{
    [key: string]: number;
  }>({});
  const [currentPage, setCurrentPage] = useState(1);

  const isTouchDevice = useIsTouchDevice();

  // Use provided data or fallback to defaults
  const finalProducts = products.map((product) => ({
    ...product,
    price: (1 + commissionPercentage / 100) * product.price,
  }));
  const finalCategories = categories;

  // Add counts to categories
  const categoriesWithCounts = useMemo(() => {
    const categoryCounts = finalCategories.map((category) => ({
      ...category,
      count:
        category.id === "all"
          ? finalProducts.length
          : finalProducts.filter((p) => p.category.id === category.id).length,
    }));

    categoryCounts.unshift({
      id: "all",
      name: "All Products",
      count: finalProducts.length,
      description: "All available products",
    });

    return categoryCounts;
  }, [finalCategories, finalProducts]);

  // Filter products by category
  const filteredProducts = useMemo(() => {
    return selectedCategory === "all"
      ? finalProducts
      : finalProducts.filter(
          (product) => product.category.id === selectedCategory
        );
  }, [selectedCategory, finalProducts]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Reset to first page when category changes
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1);
  };

  const nextImage = (productId: string) => {
    const product = finalProducts.find((p) => p.id === productId);
    const currentIndex = currentImageIndex[productId] || 0;
    const nextIndex = (currentIndex + 1) % (product?.images?.length || 0);
    setCurrentImageIndex((prev) => ({ ...prev, [productId]: nextIndex }));
  };

  const prevImage = (productId: string) => {
    const product = finalProducts.find((p) => p.id === productId);
    const currentIndex = currentImageIndex[productId] || 0;
    const prevIndex =
      currentIndex === 0
        ? (product?.images?.length || 0) - 1
        : currentIndex - 1;
    setCurrentImageIndex((prev) => ({ ...prev, [productId]: prevIndex }));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    // Scroll to products section when page changes
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Generate page numbers for pagination
  const generatePaginationItems = () => {
    const items = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => handlePageChange(i)}
              isActive={currentPage === i}
              className="cursor-pointer"
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      // Complex pagination with ellipsis
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, currentPage + 2);

      // Always show first page
      if (startPage > 1) {
        items.push(
          <PaginationItem key={1}>
            <PaginationLink
              onClick={() => handlePageChange(1)}
              className="cursor-pointer"
            >
              1
            </PaginationLink>
          </PaginationItem>
        );

        if (startPage > 2) {
          items.push(
            <PaginationItem key="ellipsis-start">
              <PaginationEllipsis />
            </PaginationItem>
          );
        }
      }

      // Show current range
      for (let i = startPage; i <= endPage; i++) {
        items.push(
          <PaginationItem key={i}>
            <PaginationLink
              onClick={() => handlePageChange(i)}
              isActive={currentPage === i}
              className="cursor-pointer"
            >
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }

      // Always show last page
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
          items.push(
            <PaginationItem key="ellipsis-end">
              <PaginationEllipsis />
            </PaginationItem>
          );
        }

        items.push(
          <PaginationItem key={totalPages}>
            <PaginationLink
              onClick={() => handlePageChange(totalPages)}
              className="cursor-pointer"
            >
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        );
      }
    }

    return items;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 pt-24 sm:pt-24 pb-12 sm:pb-16">
        {/* Main Layout: Grid Layout for sidebar + content */}
        <div className="lg:grid lg:grid-cols-[auto_1fr] lg:gap-4 xl:gap-6 lg:items-start flex flex-col gap-4 sm:gap-6">
          {/* Left Sidebar - Categories */}
          <aside className="lg:w-64 xl:w-72">
            <CategoriesMegaMenu
              categories={categoriesWithCounts}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
            />
            
            {/* Promo Cards Below Categories */}
            <div className="mt-4 sm:mt-6">
              <SidebarPromoCards />
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="space-y-6 sm:space-y-8">
            {/* Hero Banner */}
            <HeroBanner />

            {/* Products Section */}
            <div>
            {/* Products Section Header */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">
                    {selectedCategory === "all" 
                      ? "All Products" 
                      : categoriesWithCounts.find(c => c.id === selectedCategory)?.name}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {filteredProducts.length === 0
                      ? "No products found"
                      : `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''} available`}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">Page {currentPage}</span>
                  <span className="text-gray-400">of</span>
                  <span className="font-medium">{totalPages || 1}</span>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {currentProducts.map((product) => {
            // Ensure we have images and valid index
            const hasImages = product.images && product.images.length > 0;
            const safeCurrentIndex = hasImages ? (currentImageIndex[product.id] || 0) : 0;
            const displayImage = hasImages ? product.images[safeCurrentIndex] : null;
            
            return (
              <Link href={`/product/${product.id}`} key={product.id}>
                <Card
                  className="group relative overflow-hidden transition-all duration-300 cursor-pointer bg-white border border-gray-200 hover:border-primary/30 hover:shadow-xl hover:-translate-y-1 rounded-2xl"
                >
                <CardContent className="p-4 relative z-10">
                  {/* Image Carousel */}
                  <div className="relative mb-4 bg-gray-50 rounded-xl overflow-hidden">
                    <div className="aspect-square relative">
                      <Image
                        src={getProxiedImageUrl(displayImage?.url)}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain p-4 transition-transform duration-300"
                        loading="lazy"
                        quality={85}
                      />

                      {/* Wishlist Button */}
                      <div className="absolute top-2 right-2 z-20">
                        <WishlistButton productId={product.id} size="sm" />
                      </div>

                      {/* Carousel Controls */}
                      {product.images.length > 1 && (
                        <>
                          <Button
                            variant="secondary"
                            size="icon"
                            onClick={() => prevImage(product.id)}
                            className={cn(
                              "absolute left-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100",
                              isTouchDevice && "opacity-100"
                            )}
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="icon"
                            onClick={() => nextImage(product.id)}
                            className={cn(
                              "absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full shadow-md transition-all duration-200 opacity-0 group-hover:opacity-100",
                              isTouchDevice && "opacity-100"
                            )}
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Button>

                          {/* Dots Indicator */}
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                            {product.images.map((_, index) => (
                              <div
                                key={index}
                                className={`w-2 h-2 rounded-full transition-all duration-200 ${
                                  index === safeCurrentIndex
                                    ? "bg-primary"
                                    : "bg-muted-foreground/40"
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-900 text-base leading-tight line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-primary">
                        {formatCurrency(product.price)}
                      </span>
                      <Badge 
                        variant="secondary" 
                        className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-700"
                      >
                        {product.category.name}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className="text-xs font-medium border-gray-300 text-gray-600"
                      >
                        MOQ: {product.moq} {product.moq === 1 ? 'unit' : 'units'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-4 pt-3 relative z-10">
                  <AddToCartButton
                    item={{
                      id: product.id,
                      price: product.price,
                      name: product.name,
                      image: getProxiedImageUrl(hasImages ? product.images[0]?.url : undefined),
                      description: product.description,
                    }}
                    minOrderAmountWholeSale={minOrderAmountWholeSale}
                  />
                </CardFooter>
                </Card>
              </Link>
            );
          })}
            </div>
            </div>
          </div>
        </div>

        {/* Pagination - Below Everything */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) setCurrentPage(currentPage - 1);
                    }}
                    className={cn(
                      currentPage === 1 && "pointer-events-none opacity-50"
                    )}
                  />
                </PaginationItem>
                {generatePaginationItems()}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                    }}
                    className={cn(
                      currentPage === totalPages && "pointer-events-none opacity-50"
                    )}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <div className="text-muted-foreground mb-4">
              <ShoppingCart className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              No products found
            </h3>
            <p className="text-muted-foreground">
              {finalCategories.length > 0
                ? `Try selecting a different category`
                : `Please adjust your search query.`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsComponent;
