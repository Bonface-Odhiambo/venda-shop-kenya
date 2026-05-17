"use client";

import { ProductsSearchBar } from "@/app/(non-admin)/_components/products_search-bar";
import Link from "next/link";
import Image from "next/image";
import CartDisplayButton from "./cart-display-button";
import MobileSearchDialog from "./mobile-search";
import NavigationMenu from "./navigation-menu";
import UserButton from "./user-button";
import { Suspense, useEffect, useState } from "react";
import { Heart } from "lucide-react";

export default function Header({}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="w-full fixed top-0 left-0 right-0 z-50 px-4 pt-5 pb-2">
      <div 
        className={`
          glass-card max-w-7xl mx-auto rounded-3xl shadow-lg
          transition-all duration-500 ease-out
          ${scrolled ? 'shadow-xl bg-white/90' : 'shadow-md'}
        `}
      >
      <div className="flex items-center px-6 py-4">
        {/* Mobile Layout */}
        <div className="flex items-center justify-between w-full lg:hidden">
          {/* Left: Menu + Logo */}
          <div className="flex items-center space-x-3">
            <NavigationMenu />

            <Link href="/" className="flex items-center space-x-2 group">
              <Image
                src="/venda-logo.png"
                alt="Venda Shop logo"
                width={32}
                height={32}
                className="h-8 w-8 rounded-xl transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <span className="text-lg font-bold gradient-text">
                Venda Shop
              </span>
            </Link>
          </div>

          {/* Right: Search + Wishlist + Cart + User */}
          <div className="flex items-center space-x-2">
            <Suspense fallback={<div className="w-8 h-8" />}>
              <MobileSearchDialog />
            </Suspense>
            <Link 
              href="/wishlist"
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
            </Link>
            <CartDisplayButton />
            <UserButton />
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:flex items-center justify-between w-full">
          {/* Logo and Brand */}
          <Link href="/" className="flex items-center space-x-3 group">
            <Image
              src="/venda-logo.png"
              alt="Venda Shop logo"
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl transition-transform duration-300 group-hover:scale-105 floating"
              priority
            />
            <span className="text-2xl font-black gradient-text">
              Venda Shop
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-8">
            <Link
              href="/"
              className="relative text-foreground font-medium hover:text-black transition-colors group py-2"
            >
              All Products
              <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-[#00D084] to-[#00E89C] -translate-x-1/2 group-hover:w-4/5 transition-all duration-300 rounded-full"></span>
            </Link>
            <Link
              href="/become-seller"
              className="relative text-foreground font-medium hover:text-black transition-colors group py-2"
            >
              Become a Seller
              <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-gradient-to-r from-[#00D084] to-[#00E89C] -translate-x-1/2 group-hover:w-4/5 transition-all duration-300 rounded-full"></span>
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8">
            <Suspense
              fallback={
                <div className="w-full h-10 bg-gray-100 rounded-lg animate-pulse" />
              }
            >
              <ProductsSearchBar />
            </Suspense>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            <Link 
              href="/wishlist"
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
            </Link>
            <CartDisplayButton />
            <UserButton />
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
