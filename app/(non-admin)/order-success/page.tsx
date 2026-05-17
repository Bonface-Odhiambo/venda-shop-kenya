"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Package, Clock, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <div className="floating mb-6">
            <CheckCircle className="h-24 w-24 text-green-500 mx-auto" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">
            <span className="text-green-600">Order Confirmed!</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-2">
            Thank you for your purchase
          </p>
          <p className="text-muted-foreground">
            Your order has been successfully placed and is being processed
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Order Processing */}
          <Card className="glass-card border-0 rounded-2xl text-center">
            <CardHeader>
              <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full w-fit">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Your order is being prepared and will be shipped within 24 hours
              </p>
            </CardContent>
          </Card>

          {/* Shipping */}
          <Card className="glass-card border-0 rounded-2xl text-center">
            <CardHeader>
              <div className="mx-auto mb-4 p-3 bg-orange-100 rounded-full w-fit">
                <Package className="h-8 w-8 text-orange-600" />
              </div>
              <CardTitle className="text-lg">Shipping</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Estimated delivery: 2-3 business days
              </p>
            </CardContent>
          </Card>

          {/* Support */}
          <Card className="glass-card border-0 rounded-2xl text-center">
            <CardHeader>
              <div className="mx-auto mb-4 p-3 bg-green-100 rounded-full w-fit">
                <MessageCircle className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-lg">Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Need help? Contact our customer support team
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Order Details Card */}
        <Card className="glass-card border-0 rounded-2xl mb-8">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">What's Next?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="p-2 bg-green-600 rounded-full">
                <CheckCircle className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-green-800">Payment Confirmed</h3>
                <p className="text-sm text-green-600">
                  Your M-Pesa payment has been successfully processed
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="p-2 bg-blue-600 rounded-full">
                <Package className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-800">Order Confirmation</h3>
                <p className="text-sm text-blue-600">
                  You'll receive an email confirmation with your order details and tracking information
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="p-2 bg-orange-600 rounded-full">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-orange-800">Delivery Updates</h3>
                <p className="text-sm text-orange-600">
                  We'll send you SMS updates when your order is shipped and out for delivery
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            asChild
            className="bg-green-600 hover:bg-green-700 text-white font-bold px-8 py-3 rounded-xl transition-all duration-300 hover:scale-105"
            size="lg"
          >
            <Link href="/">
              Continue Shopping
            </Link>
          </Button>
          
          <Button 
            asChild
            variant="outline"
            className="border-green-600 text-green-600 hover:bg-green-50 font-bold px-8 py-3 rounded-xl transition-all duration-300 hover:scale-105"
            size="lg"
          >
            <Link href="/orders">
              View My Orders
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
