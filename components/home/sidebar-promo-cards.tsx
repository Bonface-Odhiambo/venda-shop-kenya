"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Handshake, Package, TrendingDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrustBanner } from "./trust-banner";

const promoCards = [
  {
    id: 1,
    title: "Request a Deal",
    description: "Get custom quotes for bulk orders",
    icon: Handshake,
    gradient: "from-blue-500 to-cyan-500",
    href: "/request-deal",
    badge: "Popular",
    hasButton: true,
  },
  {
    id: 2,
    title: "Errands Service",
    description: "We handle your shopping errands",
    icon: Package,
    gradient: "from-orange-500 to-red-500",
    href: "/errands-request",
    badge: "KSh 200",
    hasButton: true,
  },
  {
    id: 3,
    title: "Flash Sales",
    description: "Limited time offers up to 40% off",
    icon: TrendingDown,
    gradient: "from-green-500 to-emerald-500",
    href: "/#products-section",
    badge: "Hot",
    hasButton: false,
  },
];

export function SidebarPromoCards() {
  const router = useRouter();

  const handleCardClick = (promo: typeof promoCards[0], e: React.MouseEvent) => {
    if (promo.hasButton) {
      e.preventDefault();
      // Redirect to the page which will handle login check
      router.push(promo.href);
    }
  };

  return (
    <div className="space-y-4">
      {promoCards.map((promo) => {
        const Icon = promo.icon;
        
        const cardContent = (
          <Card 
              className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
              onClick={(e) => promo.hasButton && handleCardClick(promo, e)}
            >
              <CardContent className="p-0">
                <div className={`bg-gradient-to-br ${promo.gradient} p-4 sm:p-5 relative overflow-hidden min-h-[140px] sm:min-h-[160px] flex flex-col justify-between`}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-2xl"></div>
                  </div>
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                      <div className="p-2 sm:p-2.5 bg-white/25 rounded-xl backdrop-blur-sm shadow-lg">
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>
                      <Badge className="bg-white text-gray-900 hover:bg-white font-semibold px-2 py-0.5 sm:px-3 sm:py-1 text-xs sm:text-sm shadow-md">
                        {promo.badge}
                      </Badge>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-white font-bold text-xl mb-2 leading-tight">
                        {promo.title}
                      </h3>
                      <p className="text-white/95 text-sm leading-relaxed">
                        {promo.description}
                      </p>
                    </div>
                    
                    {promo.hasButton && (
                      <Button 
                        variant="secondary" 
                        size="default"
                        className="w-full mt-4 group-hover:scale-105 transition-all font-bold shadow-lg hover:shadow-xl"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(promo.href);
                        }}
                      >
                        Request
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
        );
        
        return promo.hasButton ? (
          <div key={promo.id}>{cardContent}</div>
        ) : (
          <Link key={promo.id} href={promo.href}>
            {cardContent}
          </Link>
        );
      })}
      
      {/* Trust Banner - Below Flash Sales */}
      <TrustBanner />
    </div>
  );
}
