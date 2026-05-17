import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { CategoriesTable } from "./_components/categories-table";
import { getCategories } from "./_actions/categories";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Plus, Tags } from "lucide-react";
import { AddCategoryButton } from "./_components/add-category-button";

export default async function ProductCategoriesPage() {
  // Check authentication and admin role
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  // Fetch categories
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-2">
        <Tags className="h-6 w-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Product Categories
          </h1>
          <p className="text-muted-foreground">
            Manage product categories for better organization and customer
            navigation.
          </p>
        </div>
      </div>

      <Separator />

      {/* Add Category Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Categories Management</CardTitle>
              <CardDescription>
                View and manage all product categories. Create new categories to
                organize your products.
              </CardDescription>
            </div>
            <AddCategoryButton />
          </div>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<CategoriesTableSkeleton />}>
            <CategoriesTable categories={categories} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}

// Loading skeleton for the categories table
function CategoriesTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-gray-100 rounded mb-2"></div>
        ))}
      </div>
    </div>
  );
}
