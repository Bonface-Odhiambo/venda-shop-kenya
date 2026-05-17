"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Package, MapPin, Phone, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ErrandsRequestFormProps {
  userId: string;
  userPhone: string;
}

export function ErrandsRequestForm({ userId, userPhone }: ErrandsRequestFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    phoneNumber: userPhone,
    deliveryLocation: "",
    shoppingList: "",
    additionalNotes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.phoneNumber || !formData.deliveryLocation || !formData.shoppingList) {
      toast.error("Please fill in all required fields");
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/errands/request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            phoneNumber: formData.phoneNumber,
            deliveryLocation: formData.deliveryLocation,
            shoppingList: formData.shoppingList,
            additionalNotes: formData.additionalNotes,
          }),
        });

        const result = await response.json();

        if (!response.ok) {
          toast.error(result.error || "Failed to submit request");
          return;
        }

        toast.success("Request submitted! Check your phone for MPESA payment prompt.");
        
        // Redirect to confirmation page after 2 seconds
        setTimeout(() => {
          router.push(`/errands-request/confirmation?requestId=${result.requestId}`);
        }, 2000);
      } catch (error) {
        console.error("Error submitting errands request:", error);
        toast.error("Failed to submit request. Please try again.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Phone Number */}
      <div>
        <Label htmlFor="phoneNumber" className="flex items-center gap-2 mb-2 font-semibold text-sm">
          <Phone className="w-4 h-4" />
          MPESA Number *
        </Label>
        <Input
          id="phoneNumber"
          type="tel"
          placeholder="254712345678"
          value={formData.phoneNumber}
          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
          required
          className="text-base h-11"
        />
      </div>

      {/* Delivery Location */}
      <div>
        <Label htmlFor="deliveryLocation" className="flex items-center gap-2 mb-2 font-semibold text-sm">
          <MapPin className="w-4 h-4" />
          Delivery Address *
        </Label>
        <Input
          id="deliveryLocation"
          type="text"
          placeholder="Westlands, Nairobi"
          value={formData.deliveryLocation}
          onChange={(e) => setFormData({ ...formData, deliveryLocation: e.target.value })}
          required
          className="text-base h-11"
        />
      </div>

      {/* Shopping List */}
      <div>
        <Label htmlFor="shoppingList" className="flex items-center gap-2 mb-2 font-semibold text-sm">
          <ShoppingBag className="w-4 h-4" />
          Shopping List *
        </Label>
        <Textarea
          id="shoppingList"
          placeholder="2kg rice, 1L milk, bread..."
          value={formData.shoppingList}
          onChange={(e) => setFormData({ ...formData, shoppingList: e.target.value })}
          required
          rows={5}
          className="text-base min-h-[120px]"
        />
        <p className="text-xs text-gray-500 mt-1">
          Include quantities and brands
        </p>
      </div>

      {/* Additional Notes */}
      <div>
        <Label htmlFor="additionalNotes" className="flex items-center gap-2 mb-2 font-semibold text-sm">
          <Package className="w-4 h-4" />
          Special Instructions (Optional)
        </Label>
        <Textarea
          id="additionalNotes"
          placeholder="Special requests or preferences..."
          value={formData.additionalNotes}
          onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
          rows={3}
          className="text-base min-h-[80px]"
        />
      </div>

      {/* Payment Info Card */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardContent className="pt-4 pb-4 px-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg shrink-0">
              <Package className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-green-900 text-sm sm:text-base">Service Fee: KSh 200</h4>
              <p className="text-xs text-green-700">Pay for items on delivery</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isPending}
        className="w-full h-12 sm:h-14 text-base sm:text-lg font-bold shadow-lg hover:shadow-xl transition-shadow"
        size="lg"
      >
        {isPending ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            Submit & Pay KSh 200
          </>
        )}
      </Button>
    </form>
  );
}
