"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ErrandsRequestForm } from "./_components/errands-request-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

function ErrandsRequestContent() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.error("Please login or sign up to request errands service");
      router.push("/login?redirect=/errands-request");
    }
  }, [session, isPending, router]);

  // Show loading while checking authentication
  if (isPending) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  // Don't render form if not authenticated
  if (!session?.user) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)] bg-gray-50 pt-24 pb-6 sm:pb-12">
      <div className="max-w-3xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-4 sm:p-6 lg:p-8">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
              Errands Service
            </h1>
            <p className="text-base sm:text-lg text-gray-600 mb-3 sm:mb-4">
              We shop and deliver for <strong className="text-primary">KSh 200</strong>
            </p>
            <div className="bg-gradient-to-r from-primary/10 to-green-50 border-l-4 border-primary rounded-lg p-3 sm:p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
                  <span className="text-gray-700">Submit your list</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
                  <span className="text-gray-700">Pay KSh 200 via MPESA</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
                  <span className="text-gray-700">We shop & deliver</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">4</span>
                  <span className="text-gray-700">Pay for items on delivery</span>
                </div>
              </div>
            </div>
          </div>

          <ErrandsRequestForm userId={session.user.id} userPhone={session.user.phoneNumber || ""} />
        </div>
      </div>
    </div>
  );
}

export default function ErrandsRequestPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-[calc(100vh-200px)] bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  return <ErrandsRequestContent />;
}
