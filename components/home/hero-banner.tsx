"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

interface BannerSlide {
  id: string | number;
  title: string;
  subtitle: string;
  bgColor: string;
  productImage?: string;
  imageUrl?: string;
  badge: string;
  price: string;
  category: string;
}

const defaultBannerSlides: BannerSlide[] = [
  {
    id: 1,
    title: "Agricultural Equipment",
    subtitle: "Farm tools, seeds & wholesale supplies",
    bgColor: "from-primary to-green-600",
    productImage: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80",
    badge: "HOT DEAL",
    price: "Up to 35% OFF",
    category: "Agriculture",
  },
  {
    id: 2,
    title: "Fashion & Apparel",
    subtitle: "Trendy clothing for men, women & kids",
    bgColor: "from-green-600 to-emerald-600",
    productImage: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    badge: "TRENDING",
    price: "Starting at KSh 500",
    category: "Fashion",
  },
  {
    id: 3,
    title: "Home & Kitchen",
    subtitle: "Quality home essentials & storage solutions",
    bgColor: "from-emerald-600 to-green-700",
    productImage: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80",
    badge: "BEST SELLER",
    price: "Wholesale Prices",
    category: "Home",
  },
];

export function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [bannerSlides, setBannerSlides] = useState<BannerSlide[]>(defaultBannerSlides);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await fetch('/api/admin/hero-banners?activeOnly=true');
        const data = await response.json();
        
        if (data.banners && data.banners.length > 0) {
          const formattedBanners = data.banners.map((banner: any) => ({
            id: banner.id,
            title: banner.title,
            subtitle: banner.subtitle,
            bgColor: banner.bgColor,
            productImage: banner.imageUrl,
            imageUrl: banner.imageUrl,
            badge: banner.badge,
            price: banner.price,
            category: banner.category,
          }));
          setBannerSlides(formattedBanners);
        }
      } catch (error) {
        console.error('Error fetching hero banners:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanners();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [bannerSlides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + bannerSlides.length) % bannerSlides.length);
  };

  const currentBanner = bannerSlides[currentSlide];
  const imageUrl = currentBanner.imageUrl || currentBanner.productImage;

  return (
    <div className="relative w-full h-[300px] sm:h-[350px] lg:h-[400px] rounded-xl overflow-hidden shadow-2xl">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-r ${currentBanner.bgColor} transition-all duration-700`}>
        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative h-full flex items-center px-4 sm:px-8 md:px-12 lg:px-16">
        <div className="flex-1 text-white z-10">
          {/* Badge */}
          <div className="inline-block mb-4">
            <span className="bg-yellow-400 text-gray-900 px-5 py-2 rounded-full text-sm font-bold uppercase shadow-lg">
              {currentBanner.badge}
            </span>
          </div>

          {/* Title */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-3 leading-tight">
            {currentBanner.title}
          </h2>

          {/* Subtitle */}
          <p className="text-lg md:text-xl mb-4 opacity-90">
            {currentBanner.subtitle}
          </p>

          {/* Price/Offer */}
          <div className="mb-6">
            <span className="text-2xl md:text-3xl font-bold">
              {currentBanner.price}
            </span>
          </div>

          {/* CTA Button */}
          <Button 
            size="lg"
            className="bg-white text-primary hover:bg-gray-100 font-bold px-6 py-4 sm:px-8 sm:py-6 text-base sm:text-lg rounded-full shadow-lg"
          >
            SHOP NOW
          </Button>
        </div>

        {/* Product Image */}
        <div className="hidden lg:block flex-1">
          <div className="relative h-80 w-80 mx-auto">
            <div className="absolute inset-0 bg-white/10 rounded-2xl backdrop-blur-sm p-6 flex items-center justify-center">
              <div className="relative w-full h-full">
                <Image
                  src={imageUrl || ''}
                  alt={currentBanner.title}
                  fill
                  className="object-contain drop-shadow-2xl"
                  sizes="320px"
                  priority
                />
              </div>
            </div>
            {/* Category Badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2">
              <span className="bg-white text-primary px-6 py-2 rounded-full text-sm font-bold shadow-xl flex items-center gap-2">
                <Package className="w-4 h-4" />
                {currentBanner.category}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <Button
        variant="ghost"
        size="icon"
        onClick={prevSlide}
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-lg"
      >
        <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={nextSlide}
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-lg"
      >
        <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
      </Button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
        {bannerSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentSlide
                ? "w-8 h-3 bg-white"
                : "w-3 h-3 bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
