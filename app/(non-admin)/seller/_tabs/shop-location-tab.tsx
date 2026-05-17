import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MapPin, Store } from "lucide-react";
import { SellerLocation } from "@prisma/client";
import { use } from "react";

type Props = {
  sellerLocationPropmise: Promise<SellerLocation | null>;
  shopName: string | null;
};

export default function ShopLocation({
  sellerLocationPropmise,
  shopName,
}: Props) {
  const shopLocation = use(sellerLocationPropmise);

  if (!shopLocation || !shopName) {
    return (
      <Card>
        <CardContent className="text-center">
          <p className="text-muted-foreground">No shop location set.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Store className="h-5 w-5" />
          My Store Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Shop Name</p>
            <p className="font-medium">{shopName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Location</p>
            <p className="font-medium">{shopLocation.locationName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Latitude</p>
            <p className="font-mono text-xs text-muted-foreground">
              {shopLocation.latitude}°
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Longitude</p>
            <p className="font-mono text-xs text-muted-foreground">
              {shopLocation.longitude}°
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Location coordinates for reference
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
