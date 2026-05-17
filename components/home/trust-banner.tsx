"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Shield, Zap, Percent, CheckCircle } from "lucide-react";

export function TrustBanner() {
  return (
    <Card className="overflow-hidden border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardContent className="p-0">
        <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-500 p-5 relative overflow-hidden">
          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-300 rounded-full blur-2xl animate-pulse delay-75"></div>
            <div className="absolute top-1/2 left-1/2 w-36 h-36 bg-blue-300 rounded-full blur-3xl animate-pulse delay-150"></div>
          </div>
          
          <div className="relative z-10">
            {/* Header */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center p-2.5 bg-white/20 rounded-full backdrop-blur-sm shadow-lg mb-3">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-white font-extrabold text-2xl mb-1 drop-shadow-lg">
                Shop with Confidence
              </h3>
              <p className="text-white/95 text-sm font-medium">
                Your trusted marketplace
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 gap-3 mt-4">
              {/* Fraud Protection */}
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20 hover:bg-white/25 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500 rounded-lg shadow-lg">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm mb-0.5">
                      100% Fraud Protection
                    </h4>
                    <p className="text-white/90 text-xs">
                      Secure payments & buyer protection
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-green-300" />
                </div>
              </div>

              {/* Fast Delivery */}
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20 hover:bg-white/25 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500 rounded-lg shadow-lg">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm mb-0.5">
                      Lightning Fast Delivery
                    </h4>
                    <p className="text-white/90 text-xs">
                      2-3 days nationwide delivery
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-blue-300" />
                </div>
              </div>

              {/* Amazing Discounts */}
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20 hover:bg-white/25 transition-all">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-500 rounded-lg shadow-lg">
                    <Percent className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm mb-0.5">
                      Up to 40% Off Daily
                    </h4>
                    <p className="text-white/90 text-xs">
                      Wholesale prices for everyone
                    </p>
                  </div>
                  <CheckCircle className="w-5 h-5 text-yellow-300" />
                </div>
              </div>
            </div>

            {/* Bottom Badge */}
            <div className="mt-4 text-center">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-white font-bold text-xs">
                  10,000+ Happy Customers
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
