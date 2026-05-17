"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminRegistrationBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const response = await fetch("/api/admin-status");
        const data = await response.json();

        // Show banner if no admin exists and user hasn't dismissed it
        const dismissed = localStorage.getItem("admin-banner-dismissed");
        if (!data.adminExists && !dismissed) {
          setShowBanner(true);
        }
      } catch (error) {
        console.error("Failed to check admin status:", error);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminStatus();
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    localStorage.setItem("admin-banner-dismissed", "true");
  };

  if (isLoading || !showBanner) {
    return null;
  }

  return (
    <div className="bg-purple-600 text-white border-b z-500 relative">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium">
              No admin account found. Set up your admin account to manage the
              platform.
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <Link href="/register-admin">
              <Button
                variant="secondary"
                size="sm"
                className="bg-white text-purple-600 hover:bg-gray-100"
              >
                Register Admin
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={dismissBanner}
              className="text-white hover:bg-purple-700 p-1"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
