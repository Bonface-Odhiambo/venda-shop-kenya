"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, DollarSign, Truck, Save, Loader2 } from "lucide-react";
import {
  updateGlobalSettings,
  updateDeliverySettings,
} from "../_actions/settings";
import { toast } from "sonner";

interface GlobalSettings {
  id: string;
  minOrderAmountWholeSale: number;
  commissionPercentage: number;
}

interface DeliverySettings {
  id: string;
  weightBaseWeight: number;
  weightBaseFee: number;
  weightAdditionalKgCost: number;
  weightFragileMultiplier: number;
  volumeBaseVolume: number;
  volumeBaseFee: number;
  volumeAdditionalM3Cost: number;
  volumeFragileMultiplier: number;
  distanceBaseDistance: number;
  distanceBaseFee: number;
  distanceAdditionalKmCost: number;
  distanceFragileMultiplier: number;
}

interface AdminSettingsProps {
  globalSettings: GlobalSettings | null;
  deliverySettings: DeliverySettings | null;
}

export function AdminSettings({
  globalSettings,
  deliverySettings,
}: AdminSettingsProps) {
  const [isPendingGlobal, startTransitionGlobal] = useTransition();
  const [isPendingDelivery, startTransitionDelivery] = useTransition();

  const [globalData, setGlobalData] = useState({
    minOrderAmountWholeSale: globalSettings?.minOrderAmountWholeSale || 5000,
    commissionPercentage: globalSettings?.commissionPercentage || 7.0,
  });

  const [deliveryData, setDeliveryData] = useState({
    weightBaseWeight: deliverySettings?.weightBaseWeight || 1.0,
    weightBaseFee: deliverySettings?.weightBaseFee || 100,
    weightAdditionalKgCost: deliverySettings?.weightAdditionalKgCost || 50,
    weightFragileMultiplier: deliverySettings?.weightFragileMultiplier || 1.5,
    volumeBaseVolume: deliverySettings?.volumeBaseVolume || 0.1,
    volumeBaseFee: deliverySettings?.volumeBaseFee || 120,
    volumeAdditionalM3Cost: deliverySettings?.volumeAdditionalM3Cost || 200,
    volumeFragileMultiplier: deliverySettings?.volumeFragileMultiplier || 1.5,
    distanceBaseDistance: deliverySettings?.distanceBaseDistance || 5.0,
    distanceBaseFee: deliverySettings?.distanceBaseFee || 150,
    distanceAdditionalKmCost: deliverySettings?.distanceAdditionalKmCost || 30,
    distanceFragileMultiplier:
      deliverySettings?.distanceFragileMultiplier || 1.3,
  });

  const handleSaveGlobalSettings = async () => {
    startTransitionGlobal(async () => {
      const result = await updateGlobalSettings(globalData);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error || "Failed to save global settings");
      }
    });
  };

  const handleSaveDeliverySettings = async () => {
    startTransitionDelivery(async () => {
      const result = await updateDeliverySettings(deliveryData);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.error || "Failed to save delivery settings");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Global Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Global Platform Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="commission">Commission Percentage (%)</Label>
              <Input
                id="commission"
                type="number"
                step="0.1"
                value={globalData.commissionPercentage}
                onChange={(e) =>
                  setGlobalData((prev) => ({
                    ...prev,
                    commissionPercentage: parseFloat(e.target.value) || 0,
                  }))
                }
              />
              <p className="text-sm text-gray-500 mt-1">
                Platform commission on each transaction
              </p>
            </div>
            <div>
              <Label htmlFor="wholesale">Minimum Wholesale Order (KSh)</Label>
              <Input
                id="wholesale"
                type="number"
                value={globalData.minOrderAmountWholeSale}
                onChange={(e) =>
                  setGlobalData((prev) => ({
                    ...prev,
                    minOrderAmountWholeSale: parseFloat(e.target.value) || 0,
                  }))
                }
              />
              <p className="text-sm text-gray-500 mt-1">
                Minimum order amount for wholesale purchases
              </p>
            </div>
          </div>
          <Button
            onClick={handleSaveGlobalSettings}
            disabled={isPendingGlobal}
            className="w-full md:w-auto"
          >
            {isPendingGlobal ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isPendingGlobal ? "Saving..." : "Save Global Settings"}
          </Button>
        </CardContent>
      </Card>

      {/* Delivery Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Truck className="h-5 w-5" />
            <span>Delivery Pricing Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Weight-based Pricing */}
          <div>
            <h3 className="text-lg font-medium mb-3">Weight-based Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="weightBase">Base Weight (kg)</Label>
                <Input
                  id="weightBase"
                  type="number"
                  step="0.1"
                  value={deliveryData.weightBaseWeight}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      weightBaseWeight: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="weightBaseFee">Base Fee (KSh)</Label>
                <Input
                  id="weightBaseFee"
                  type="number"
                  value={deliveryData.weightBaseFee}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      weightBaseFee: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="weightAdditional">
                  Additional per kg (KSh)
                </Label>
                <Input
                  id="weightAdditional"
                  type="number"
                  value={deliveryData.weightAdditionalKgCost}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      weightAdditionalKgCost: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="weightFragile">Fragile Multiplier</Label>
                <Input
                  id="weightFragile"
                  type="number"
                  step="0.1"
                  value={deliveryData.weightFragileMultiplier}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      weightFragileMultiplier: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Multiplier for fragile items
                </p>
              </div>
            </div>
          </div>

          {/* Distance-based Pricing */}
          <div>
            <h3 className="text-lg font-medium mb-3">Distance-based Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="distanceBase">Base Distance (km)</Label>
                <Input
                  id="distanceBase"
                  type="number"
                  step="0.1"
                  value={deliveryData.distanceBaseDistance}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      distanceBaseDistance: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="distanceBaseFee">Base Fee (KSh)</Label>
                <Input
                  id="distanceBaseFee"
                  type="number"
                  value={deliveryData.distanceBaseFee}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      distanceBaseFee: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="distanceAdditional">
                  Additional per km (KSh)
                </Label>
                <Input
                  id="distanceAdditional"
                  type="number"
                  value={deliveryData.distanceAdditionalKmCost}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      distanceAdditionalKmCost: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="distanceFragile">Fragile Multiplier</Label>
                <Input
                  id="distanceFragile"
                  type="number"
                  step="0.1"
                  value={deliveryData.distanceFragileMultiplier}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      distanceFragileMultiplier:
                        parseFloat(e.target.value) || 0,
                    }))
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Multiplier for fragile items
                </p>
              </div>
            </div>
          </div>

          {/* Volume-based Pricing */}
          <div>
            <h3 className="text-lg font-medium mb-3">Volume-based Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="volumeBase">Base Volume (m³)</Label>
                <Input
                  id="volumeBase"
                  type="number"
                  step="0.01"
                  value={deliveryData.volumeBaseVolume}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      volumeBaseVolume: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Base volume in cubic meters
                </p>
              </div>
              <div>
                <Label htmlFor="volumeBaseFee">Base Fee (KSh)</Label>
                <Input
                  id="volumeBaseFee"
                  type="number"
                  value={deliveryData.volumeBaseFee}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      volumeBaseFee: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="volumeAdditional">
                  Additional per m³ (KSh)
                </Label>
                <Input
                  id="volumeAdditional"
                  type="number"
                  value={deliveryData.volumeAdditionalM3Cost}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      volumeAdditionalM3Cost: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Cost per additional cubic meter
                </p>
              </div>
              <div>
                <Label htmlFor="volumeFragile">Fragile Multiplier</Label>
                <Input
                  id="volumeFragile"
                  type="number"
                  step="0.1"
                  value={deliveryData.volumeFragileMultiplier}
                  onChange={(e) =>
                    setDeliveryData((prev) => ({
                      ...prev,
                      volumeFragileMultiplier: parseFloat(e.target.value) || 0,
                    }))
                  }
                />
                <p className="text-xs text-gray-500 mt-1">
                  Multiplier for fragile items
                </p>
              </div>
            </div>
          </div>

          <Button
            onClick={handleSaveDeliverySettings}
            disabled={isPendingDelivery}
            className="w-full md:w-auto"
          >
            {isPendingDelivery ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isPendingDelivery ? "Saving..." : "Save Delivery Settings"}
          </Button>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Current Configuration Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Platform Revenue</h4>
              <p className="text-sm text-gray-600">
                Commission: <strong>{globalData.commissionPercentage}%</strong>{" "}
                per transaction
              </p>
              <p className="text-sm text-gray-600">
                Wholesale threshold:{" "}
                <strong>
                  KSh {globalData.minOrderAmountWholeSale.toLocaleString()}
                </strong>
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Weight-based Pricing</h4>
              <p className="text-sm text-gray-600">
                Base: <strong>KSh {deliveryData.weightBaseFee}</strong> for{" "}
                {deliveryData.weightBaseWeight}kg
              </p>
              <p className="text-sm text-gray-600">
                Additional:{" "}
                <strong>KSh {deliveryData.weightAdditionalKgCost}</strong> per
                kg
              </p>
              <p className="text-sm text-gray-600">
                Fragile:{" "}
                <strong>{deliveryData.weightFragileMultiplier}x</strong>{" "}
                multiplier
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Volume-based Pricing</h4>
              <p className="text-sm text-gray-600">
                Base: <strong>KSh {deliveryData.volumeBaseFee}</strong> for{" "}
                {deliveryData.volumeBaseVolume}m³
              </p>
              <p className="text-sm text-gray-600">
                Additional:{" "}
                <strong>KSh {deliveryData.volumeAdditionalM3Cost}</strong> per
                m³
              </p>
              <p className="text-sm text-gray-600">
                Fragile:{" "}
                <strong>{deliveryData.volumeFragileMultiplier}x</strong>{" "}
                multiplier
              </p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Distance-based Pricing</h4>
              <p className="text-sm text-gray-600">
                Base: <strong>KSh {deliveryData.distanceBaseFee}</strong> for{" "}
                {deliveryData.distanceBaseDistance}km
              </p>
              <p className="text-sm text-gray-600">
                Additional:{" "}
                <strong>KSh {deliveryData.distanceAdditionalKmCost}</strong> per
                km
              </p>
              <p className="text-sm text-gray-600">
                Fragile:{" "}
                <strong>{deliveryData.distanceFragileMultiplier}x</strong>{" "}
                multiplier
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
