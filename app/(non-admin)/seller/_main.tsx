import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { prisma } from "@/lib/prisma";
import { MapPin, Package, Shield, Warehouse } from "lucide-react";
import { redirect } from "next/navigation";
import KycTab from "./_tabs/kyc-tab";
import ProductsTab from "./_tabs/products-tab";
import ShopLocationTab from "./_tabs/shop-location-tab";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Suspense } from "react";
import Link from "next/link";

const SellerDashboard = async () => {
  const authenticatedUser = (
    await auth.api.getSession({
      headers: await headers(),
    })
  )?.user;

  const authenticatedUserId = authenticatedUser?.id;

  if (!authenticatedUserId) redirect("/login");

  const productsPromise = prisma.product.findMany({
    where: {
      sellerId: authenticatedUserId,
    },
    include: {
      category: true,
      images: true,
      orderItem: {
        include: {
          order: true,
        },
      },
    },
  });

  const kycDocumentsPromise = prisma.file.findMany({
    where: {
      uploadedById: authenticatedUserId,
      fileType: "KYC_DOCUMENT",
    },
  });

  const shopLocationPromise = prisma.sellerLocation.findFirst({
    where: {
      seller: {
        some: {
          id: authenticatedUserId,
        },
      },
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-foreground">
              Seller Dashboard
            </h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="mb-6">
          <Link 
            href="/seller/inventory"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Warehouse className="w-4 h-4" />
            <span>Inventory Management</span>
          </Link>
        </div>

        <Tabs defaultValue="location" className="w-full">
          <TabsList className="grid w-screen sm:w-full overflow-x-scroll overflow-y-hidden overflow-auto grid-cols-3">
            <TabsTrigger
              value="location"
              className="flex items-center space-x-2"
            >
              <MapPin className="w-4 h-4" />
              <span>Shop Location</span>
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="flex items-center space-x-2"
            >
              <Package className="w-4 h-4" />
              <span>My Products</span>
            </TabsTrigger>
            <TabsTrigger value="kyc" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>KYC Documents</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="location" className="mt-6">
            <Suspense
              fallback={<LoadingSpinner message="Loading your shop..." />}
            >
              <ShopLocationTab
                shopName={authenticatedUser.storeName || null}
                sellerLocationPropmise={shopLocationPromise}
              />
            </Suspense>
          </TabsContent>

          <TabsContent value="products" className="mt-6">
            <Suspense
              fallback={<LoadingSpinner message="Loading your products..." />}
            >
              <ProductsTab productsPromise={productsPromise} />
            </Suspense>
          </TabsContent>

          <TabsContent value="kyc" className="mt-6">
            <Suspense
              fallback={
                <LoadingSpinner message="Loading your KYC documents..." />
              }
            >
              <KycTab documentsPromise={kycDocumentsPromise} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SellerDashboard;

function LoadingSpinner({ message = "Loading..." }) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
      <span className="ml-2 text-muted-foreground">{message}</span>
    </div>
  );
}
