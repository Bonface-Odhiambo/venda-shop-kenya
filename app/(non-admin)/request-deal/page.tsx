"use client";

import { useState, useEffect } from "react";

export const dynamic = 'force-dynamic';
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Handshake, Loader2, Phone } from "lucide-react";

function RequestDealContent() {
  const [message, setMessage] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !session?.user) {
      toast.error("Please login or sign up to request a deal");
      router.push("/login?redirect=/request-deal");
    }
  }, [session, isPending, router]);

  // Pre-fill phone number if user has one
  useEffect(() => {
    if (session?.user?.phoneNumber) {
      setPhoneNumber(session.user.phoneNumber);
    }
  }, [session]);

  // Show loading while checking authentication
  if (isPending) {
    return (
      <div className="container mx-auto px-4 py-8 pt-28 max-w-2xl min-h-[calc(100vh-200px)]">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // Don't render form if not authenticated
  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-8 pt-28 max-w-2xl min-h-[calc(100vh-200px)]">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login to request a deal");
      router.push("/login");
      return;
    }

    if (!message.trim()) {
      toast.error("Please enter your deal request");
      return;
    }

    if (!phoneNumber.trim()) {
      toast.error("Please provide your phone number");
      return;
    }

    // Validate phone number format (Kenyan format)
    const phoneRegex = /^(\+254|254|0)?[17]\d{8}$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s/g, ''))) {
      toast.error("Please enter a valid Kenyan phone number");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/deal-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message.trim(),
          phoneNumber: phoneNumber.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit deal request");
      }

      toast.success("Deal request submitted successfully!");
      setMessage("");
      if (!session?.user?.phoneNumber) {
        setPhoneNumber("");
      }
      
      // Optionally redirect to a confirmation page or home
      setTimeout(() => {
        router.push("/");
      }, 1500);
    } catch (error) {
      console.error("Error submitting deal request:", error);
      toast.error(error instanceof Error ? error.message : "Failed to submit deal request");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8 pt-24 sm:pt-28 max-w-2xl min-h-[calc(100vh-200px)]">
      <Card className="shadow-lg">
        <CardHeader className="space-y-3 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 sm:p-3 bg-primary/10 rounded-lg shrink-0">
              <Handshake className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-xl sm:text-2xl">Request a Special Deal</CardTitle>
              <CardDescription className="mt-1 text-sm">
                Looking for a specific product or a better price? Let us know what you need!
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium">Phone Number *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="0712345678 or +254712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="pl-10 h-11 text-base"
                  disabled={isSubmitting}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">
                We'll use this number to contact you about your request
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-sm font-medium">Your Request *</Label>
              <Textarea
                id="message"
                placeholder="Describe the product or deal you're looking for. Include details like:
- Product name or description
- Desired price range
- Quantity needed
- Any specific requirements

Example: 'I'm looking for a bulk order of 50 wireless headphones. Budget is around KES 2,000 per unit. Need them within 2 weeks.'"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={8}
                className="resize-none text-base min-h-[200px]"
                disabled={isSubmitting}
              />
              <p className="text-sm text-muted-foreground">
                {message.length}/1000 characters
              </p>
            </div>

            <div className="bg-muted/50 p-3 sm:p-4 rounded-lg space-y-2">
              <h3 className="font-semibold text-sm">What happens next?</h3>
              <ul className="text-xs sm:text-sm text-muted-foreground space-y-1">
                <li>• Our admin team will review your request</li>
                <li>• We'll search for the best deals matching your needs</li>
                <li>• You'll be contacted with available options</li>
                <li>• Response time: Usually within 24-48 hours</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                disabled={isSubmitting || !message.trim() || !phoneNumber.trim()}
                className="flex-1 h-11 text-base"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Handshake className="mr-2 h-4 w-4" />
                    Submit Request
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/")}
                disabled={isSubmitting}
                className="h-11 text-base"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 text-center text-sm text-muted-foreground">
        <p>
          Need help? Contact us at{" "}
          <a href="mailto:support@vendashop.com" className="text-primary hover:underline">
            support@vendashop.com
          </a>
        </p>
      </div>
    </div>
  );
}

export default function RequestDealPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="container mx-auto px-4 py-8 pt-28 max-w-2xl min-h-[calc(100vh-200px)]">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return <RequestDealContent />;
}
