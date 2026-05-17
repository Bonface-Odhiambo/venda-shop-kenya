import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { AdsTable } from "./_components/ads-table";
import { getAdvertisements } from "./_actions/advertisements";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Plus, Megaphone } from "lucide-react";
import { AddAdButton } from "./_components/add-ad-button";

export default async function AdsManagementPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const ads = await getAdvertisements();

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Megaphone className="h-6 w-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Advertisement Management</h1>
          <p className="text-muted-foreground">
            Create and manage advertisements to promote products and special offers.
          </p>
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Advertisements</CardTitle>
              <CardDescription>
                View and manage all advertisements. Create new ads to display across your platform.
              </CardDescription>
            </div>
            <AddAdButton />
          </div>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<AdsTableSkeleton />}>
            <AdsTable ads={ads} />
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ad Placement Guide</CardTitle>
          <CardDescription>
            Choose the right placement for maximum visibility
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Home Banner</h3>
              <p className="text-sm text-muted-foreground">
                Large banner displayed prominently on the home page. Best for major promotions.
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Home Sidebar</h3>
              <p className="text-sm text-muted-foreground">
                Sidebar ad on home page. Good for secondary promotions and brand awareness.
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Product Page</h3>
              <p className="text-sm text-muted-foreground">
                Shown on product detail pages. Great for cross-selling related products.
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Category Page</h3>
              <p className="text-sm text-muted-foreground">
                Displayed on category listing pages. Perfect for category-specific promotions.
              </p>
            </div>
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-2">Checkout Page</h3>
              <p className="text-sm text-muted-foreground">
                Shown during checkout. Ideal for last-minute offers and upsells.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AdsTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-20 bg-gray-100 rounded mb-2"></div>
        ))}
      </div>
    </div>
  );
}
