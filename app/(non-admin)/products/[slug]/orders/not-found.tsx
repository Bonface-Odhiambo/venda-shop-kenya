import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Package, Search } from "lucide-react";

export default function ProductOrdersNotFound() {
  return (
    <div className="container mx-auto py-16 px-4 max-w-2xl">
      <Card className="text-center">
        <CardHeader className="pb-8">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-2xl mb-2">Product Not Found</CardTitle>
          <p className="text-muted-foreground">
            The product you're looking for doesn't exist or you don't have
            access to view its orders.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild variant="default">
              <Link href="/seller" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Products
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/products" className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                Browse Products
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
