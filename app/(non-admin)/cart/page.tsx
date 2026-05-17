// src/components/cart-page.tsx

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Trash2, ArrowLeft, ShoppingCart, Phone, MapPin, User } from "lucide-react";
import { useCart } from "react-use-cart";
import { formatCurrency } from "@/lib/formatters";
import { toast } from "sonner";
import Link from "next/link";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const [shippingFee, setShippingFee] = useState(0);
  const [isLoadingShipping, setIsLoadingShipping] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: ""
  });

  const {
    items: cartItems,
    updateItemQuantity,
    removeItem,
    getItem,
  } = useCart();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch shipping cost whenever cart items change
  useEffect(() => {
    const fetchShippingCost = async () => {
      if (cartItems.length === 0) {
        setShippingFee(0);
        return;
      }

      setIsLoadingShipping(true);
      try {
        // Prepare items data with delivery metrics and quantity
        const itemsForShipping = cartItems.map((item) => ({
          weight: item.weight || 0,
          volume: item.volume || 0,
          isFragile: item.isFragile || false,
          quantity: item.quantity || 1,
          price: item.price || 0,
        }));

        const response = await fetch("/api/shipping-cost", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ items: itemsForShipping }),
        });

        if (response.ok) {
          const data = await response.json();
          setShippingFee(data.shippingCost);
        } else {
          // Fallback to default if calculation fails
          const settingsResponse = await fetch("/api/settings");
          if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            setShippingFee(settings.defaultTransportCost || 200);
          } else {
            setShippingFee(200); // Default fallback
          }
        }
      } catch (error) {
        console.error("Failed to fetch shipping cost:", error);
        // Fallback to default on error
        setShippingFee(200);
      } finally {
        setIsLoadingShipping(false);
      }
    };

    fetchShippingCost();
  }, [cartItems]);

  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * (item.quantity ?? 0),
    0
  );

  // Handlers for quantity change and item removal
  const handleQuantityChange = (id: string, delta: number) => {
    const minItemQuantity = getItem(id)?.minItemQuantity ?? 0;

    const item = cartItems.find((item) => item.id === id);
    if (!item) return toast.error("Item not found in cart. Please refresh.");
    const newQuantity = (item.quantity ?? 0) + delta;
    if (newQuantity < minItemQuantity) return toast.error("Cannot reduce below minimum order quantity.");
    console.log({
      itemId: id,
      currentQuantity: item.quantity,
      newQuantity,
      minItemQuantity,
    });
    updateItemQuantity(id, newQuantity);
  };

  const handleRemoveItem = (id: string) => {
    removeItem(id);
  };
  const taxRate = 0.08;
  // const taxes = subtotal * taxRate;
  const total = subtotal + shippingFee;
  // + taxes;

  // Show loading state during hydration
  if (!mounted) {
    return (
      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black mb-2">
              <span className="gradient-cta-text">Shopping Cart</span>
            </h1>
            <p className="text-muted-foreground text-lg">Loading your cart...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-black mb-2">
            <span className="gradient-cta-text">Your Cart</span>
          </h1>
          <p className="text-muted-foreground">Checkout Step 1 of 2</p>
        </div>

        {cartItems.length === 0 ? (
          // Empty State
          <div className="glass-card flex flex-col items-center justify-center h-full w-full flex-grow p-12 rounded-3xl min-h-[500px]">
            <div className="floating">
              <ShoppingCart className="h-32 w-32" style={{ color: '#9CA3AF' }} />
            </div>
            <h2 className="mt-6 text-3xl font-bold" style={{ color: '#00D084' }}>
              Your cart is empty
            </h2>
            <p className="mt-2 text-muted-foreground text-lg">
              Looks like you haven't added anything yet.
            </p>
            <Button 
              asChild 
              className="mt-8 text-white font-bold px-8 py-6 text-lg rounded-full transition-all duration-300 hover:scale-105 border-0"
              style={{
                background: 'var(--gradient-cta)',
                boxShadow: '0 10px 40px rgba(0, 208, 132, 0.3)'
              }}
            >
              <Link href="/">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Start Shopping
              </Link>
            </Button>
          </div>
        ) : (
          // Cart with items - Two column layout
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left Column: Eco-Friendly Cart */}
            <div className="lg:col-span-3">
              <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                <CardHeader className="bg-gray-100 border-b">
                  <CardTitle className="text-xl font-bold text-gray-800">Eco-Friendly Cart</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b font-semibold text-sm text-gray-600">
                    <div className="col-span-5">Item</div>
                    <div className="col-span-2 text-center">Size</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-2 text-center">Price</div>
                    <div className="col-span-1"></div>
                  </div>
                  
                  {/* Cart Items */}
                  <div className="divide-y">
                    {cartItems.map((item) => (
                      <div key={item.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-gray-50 transition-colors">
                        {/* Item Info */}
                        <div className="col-span-5 flex items-center gap-3">
                          <img
                            src={item.image || '/venda-logo.png'}
                            alt={item.name}
                            className="w-16 h-16 rounded-lg object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = '/venda-logo.png';
                            }}
                          />
                          <div>
                            <h3 className="font-semibold text-gray-800">{item.name}</h3>
                            <p className="text-sm text-gray-500">{item.description}</p>
                          </div>
                        </div>
                        
                        {/* Size */}
                        <div className="col-span-2 text-center">
                          <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">Regular</span>
                        </div>
                        
                        {/* Quantity Controls */}
                        <div className="col-span-2 flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-full"
                            onClick={() => handleQuantityChange(item.id, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-semibold">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-full"
                            onClick={() => handleQuantityChange(item.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        {/* Price */}
                        <div className="col-span-2 text-center font-bold text-green-600">
                          {formatCurrency(item.price * (item.quantity ?? 0))}
                        </div>
                        
                        {/* Remove Button */}
                        <div className="col-span-1 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Cart Totals */}
                  <div className="p-6 bg-gray-50 border-t">
                    <div className="flex justify-end space-y-2">
                      <div className="text-right space-y-2">
                        <div className="flex justify-between gap-8">
                          <span className="text-gray-600">Subtotal:</span>
                          <span className="font-semibold">{formatCurrency(subtotal)}</span>
                        </div>
                        <div className="flex justify-between gap-8">
                          <span className="text-gray-600">Shipping:</span>
                          <span className="font-semibold">{formatCurrency(shippingFee)}</span>
                        </div>
                        <Separator className="my-2" />
                        <div className="flex justify-between gap-8">
                          <span className="text-xl font-bold">Total:</span>
                          <span className="text-xl font-bold text-green-600">{formatCurrency(total)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column: Delivery Details (Green Theme) */}
            <div className="lg:col-span-2">
              <Card 
                className="border-0 rounded-2xl overflow-hidden sticky top-36"
                style={{
                  background: 'linear-gradient(135deg, #00D084 0%, #00B572 100%)',
                  boxShadow: '0 20px 60px rgba(0, 208, 132, 0.3)'
                }}
              >
                <CardHeader className="text-white">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Delivery Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-white">
                  {/* First Name */}
                  <div>
                    <Label htmlFor="firstName" className="text-white font-medium">First Name</Label>
                    <Input
                      id="firstName"
                      value={deliveryDetails.firstName}
                      onChange={(e) => setDeliveryDetails(prev => ({...prev, firstName: e.target.value}))}
                      className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                      placeholder="Enter first name"
                    />
                  </div>

                  {/* Last Name */}
                  <div>
                    <Label htmlFor="lastName" className="text-white font-medium">Last Name</Label>
                    <Input
                      id="lastName"
                      value={deliveryDetails.lastName}
                      onChange={(e) => setDeliveryDetails(prev => ({...prev, lastName: e.target.value}))}
                      className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                      placeholder="Enter last name"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <Label htmlFor="email" className="text-white font-medium">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={deliveryDetails.email}
                      onChange={(e) => setDeliveryDetails(prev => ({...prev, email: e.target.value}))}
                      className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                      placeholder="Enter email address"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <Label htmlFor="phone" className="text-white font-medium flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      Phone
                    </Label>
                    <Input
                      id="phone"
                      value={deliveryDetails.phone}
                      onChange={(e) => setDeliveryDetails(prev => ({...prev, phone: e.target.value}))}
                      className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                      placeholder="+1 555 123 4567"
                    />
                  </div>

                  {/* Address */}
                  <div>
                    <Label htmlFor="address" className="text-white font-medium">Address</Label>
                    <Textarea
                      id="address"
                      value={deliveryDetails.address}
                      onChange={(e) => setDeliveryDetails(prev => ({...prev, address: e.target.value}))}
                      className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white resize-none"
                      placeholder="123 Greenway Drive"
                      rows={2}
                    />
                  </div>

                  {/* City & Postal Code */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="city" className="text-white font-medium">City</Label>
                      <Input
                        id="city"
                        value={deliveryDetails.city}
                        onChange={(e) => setDeliveryDetails(prev => ({...prev, city: e.target.value}))}
                        className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode" className="text-white font-medium">Postal Code</Label>
                      <Input
                        id="postalCode"
                        value={deliveryDetails.postalCode}
                        onChange={(e) => setDeliveryDetails(prev => ({...prev, postalCode: e.target.value}))}
                        className="mt-1 bg-white/20 border-white/30 text-white placeholder:text-white/70 focus:border-white"
                        placeholder="12345"
                      />
                    </div>
                  </div>

                  {/* Delivery Options */}
                  <div className="pt-4 border-t border-white/20">
                    <h4 className="font-semibold mb-3">Delivery Options</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Standard Delivery</span>
                        <span>Free</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Express Delivery</span>
                        <span>{formatCurrency(shippingFee)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    asChild
                    className="w-full bg-white text-green-600 hover:bg-gray-100 font-bold py-3 text-lg rounded-xl transition-all duration-300 hover:scale-105"
                    size="lg"
                  >
                    <Link href="/checkout">
                      Proceed to Payment →
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
