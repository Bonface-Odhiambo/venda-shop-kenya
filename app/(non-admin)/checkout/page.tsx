"use client";



import { useState, useEffect } from "react";

import dynamic from "next/dynamic";



const PaystackPayment = dynamic(

  () => import("@/components/PaystackPayment").then((mod) => ({ default: mod.PaystackPayment })),

  { ssr: false }

);

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import {

  Card,

  CardContent,

  CardFooter,

  CardHeader,

  CardTitle,

} from "@/components/ui/card";

import { Separator } from "@/components/ui/separator";

import { 

  ArrowLeft, 

  CreditCard, 

  Smartphone, 

  Shield, 

  CheckCircle,

  Clock,

  MapPin,

  Phone,

  LogIn

} from "lucide-react";

import { useCart } from "react-use-cart";

import { formatCurrency } from "@/lib/formatters";

import { toast } from "sonner";

import Link from "next/link";

import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

import { Skeleton } from "@/components/ui/skeleton";



function CheckoutContent() {

  const [paymentMethod, setPaymentMethod] = useState("mpesa");

  const [mpesaPhone, setMpesaPhone] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);

  const [orderPlaced, setOrderPlaced] = useState(false);

  const [showPaystackModal, setShowPaystackModal] = useState(false);

  const [deliveryInfo, setDeliveryInfo] = useState({

    fullName: "",

    phone: "",

    address: "",

    city: "",

    postalCode: "",

  });

  

  const router = useRouter();

  const { items: cartItems, cartTotal, emptyCart } = useCart();

  const session = authClient.useSession();



  const [transportCost, setTransportCost] = useState(0);

  const [isLoadingShipping, setIsLoadingShipping] = useState(false);



  // Fetch shipping cost based on cart items (same logic as cart page)

  useEffect(() => {

    const fetchShippingCost = async () => {

      if (cartItems.length === 0) {

        setTransportCost(0);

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

          setTransportCost(data.shippingCost);

        } else {

          // Fallback to default if calculation fails

          const settingsResponse = await fetch("/api/settings");

          if (settingsResponse.ok) {

            const settings = await settingsResponse.json();

            setTransportCost(settings.defaultTransportCost || 200);

          } else {

            setTransportCost(200); // Default fallback

          }

        }

      } catch (error) {

        console.error("Failed to fetch shipping cost:", error);

        // Fallback to default on error

        setTransportCost(200);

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

  

  const total = subtotal + transportCost;



  const handleMpesaPayment = async () => {

    if (!mpesaPhone) {

      toast.error("Please enter your M-Pesa phone number");

      return;

    }



    setIsProcessing(true);

    

    try {

      toast.info("Sending M-Pesa payment request...");

      

      // Initiate STK Push

      const response = await fetch("/api/mpesa/stk-push", {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          phoneNumber: mpesaPhone,

          amount: total,

          accountReference: `ORDER-${Date.now()}`,

          transactionDesc: `Payment for ${cartItems.length} item(s)`,

        }),

      });



      const data = await response.json();



      if (data.success) {

        toast.success(data.message || "Payment request sent! Check your phone to complete the payment.");

        

        const checkoutRequestId = data.data.checkoutRequestId;

        

        // Poll for payment status

        let attempts = 0;

        const maxAttempts = 30; // Poll for up to 60 seconds (30 * 2s)

        

        const pollPaymentStatus = async () => {

          if (attempts >= maxAttempts) {

            toast.error("Payment timeout. Please try again.");

            setIsProcessing(false);

            return;

          }



          attempts++;



          try {

            const queryResponse = await fetch("/api/mpesa/query", {

              method: "POST",

              headers: {

                "Content-Type": "application/json",

              },

              body: JSON.stringify({ checkoutRequestId }),

            });



            const queryData = await queryResponse.json();



            // Check if query was successful

            if (!queryResponse.ok || !queryData.success) {

              // Query failed, continue polling

              console.log("Query failed, retrying...");

              setTimeout(pollPaymentStatus, 2000);

              return;

            }



            // Check payment result

            if (queryData.data?.resultCode === "0") {

              // Payment successful - Create order in database

              try {

                const orderResponse = await fetch("/api/orders/create", {

                  method: "POST",

                  headers: {

                    "Content-Type": "application/json",

                  },

                  body: JSON.stringify({

                    items: cartItems.map(item => ({

                      productId: item.id,

                      quantity: item.quantity,

                      price: item.price,

                      name: item.name,

                    })),

                    subtotal,

                    transportCost,

                    total,

                    deliveryInfo,

                    mpesaPhone,

                    checkoutRequestId,

                  }),

                });



                const orderData = await orderResponse.json();



                if (orderData.success) {

                  toast.success("Payment confirmed! Your order has been placed.");

                  setOrderPlaced(true);

                  emptyCart();

                  

                  setTimeout(() => {

                    router.push(`/orders/${orderData.orderId}`);

                  }, 2000);

                } else {

                  toast.error("Payment successful but failed to create order. Please contact support.");

                  setIsProcessing(false);

                }

              } catch (error) {

                console.error("Order creation error:", error);

                toast.error("Payment successful but failed to create order. Please contact support.");

                setIsProcessing(false);

              }

            } else if (queryData.data?.resultCode === "1032") {

              // User cancelled

              toast.error("Payment cancelled by user.");

              setIsProcessing(false);

            } else if (queryData.data?.resultCode === "1037") {

              // Timeout

              toast.error("Payment timeout. You didn't enter your PIN.");

              setIsProcessing(false);

            } else {

              // Still processing, poll again

              setTimeout(pollPaymentStatus, 2000);

            }

          } catch (error) {

            console.error("Query error:", error);

            // Continue polling on error

            setTimeout(pollPaymentStatus, 2000);

          }

        };



        // Start polling after 3 seconds

        setTimeout(pollPaymentStatus, 3000);

        

      } else {

        toast.error(data.message || "Failed to initiate payment. Please try again.");

        setIsProcessing(false);

      }

      

    } catch (error) {

      console.error("Payment error:", error);

      toast.error("Payment failed. Please try again.");

      setIsProcessing(false);

    }

  };



  const handleCreditCardPayment = async () => {

    if (!session.data?.user?.email) {

      toast.error("Email is required for card payment");

      return;

    }



    if (!deliveryInfo.fullName || !deliveryInfo.phone || !deliveryInfo.address || !deliveryInfo.city) {

      toast.error("Please fill in all delivery information");

      return;

    }



    setIsProcessing(true);

    try {

      // Create order first

      const orderResponse = await fetch("/api/orders/create", {

        method: "POST",

        headers: {

          "Content-Type": "application/json",

        },

        body: JSON.stringify({

          items: cartItems.map(item => ({

            productId: item.id,

            quantity: item.quantity,

            price: item.price,

            name: item.name,

          })),

          subtotal,

          transportCost,

          total,

          deliveryInfo,

          paymentMethod: "card",

        }),

      });



      const orderData = await orderResponse.json();



      if (!orderData.success) {

        toast.error(orderData.message || "Failed to create order");

        setIsProcessing(false);

        return;

      }



      // Store orderId for Paystack modal

      (window as any).pendingOrderId = orderData.orderId;



      setShowPaystackModal(true);

    } catch (error) {

      console.error("Order creation error:", error);

      toast.error("Failed to create order. Please try again.");

      setIsProcessing(false);

    }

  };



  const handlePaystackSuccess = async (reference: string) => {

    try {

      toast.info("Verifying payment...");



      const verifyResponse = await fetch(`/api/paystack/verify?reference=${reference}`);

      const verifyData = await verifyResponse.json();



      if (verifyData.success) {

        const orderId = (window as any).pendingOrderId;



        // Update order status to paid

        const updateResponse = await fetch(`/api/orders/${orderId}/update-payment`, {

          method: "POST",

          headers: {

            "Content-Type": "application/json",

          },

          body: JSON.stringify({

            paystackReference: reference,

            status: "PAID",

          }),

        });



        const updateData = await updateResponse.json();



        if (updateData.success) {

          toast.success("Payment confirmed! Your order has been placed.");

          setOrderPlaced(true);

          emptyCart();

          setShowPaystackModal(false);

          delete (window as any).pendingOrderId;

          

          setTimeout(() => {

            router.push(`/orders/${orderId}`);

          }, 2000);

        } else {

          toast.error("Payment successful but failed to update order. Please contact support.");

          setIsProcessing(false);

          setShowPaystackModal(false);

        }

      } else {

        toast.error("Payment verification failed");

        setIsProcessing(false);

        setShowPaystackModal(false);

      }

    } catch (error) {

      console.error("Payment verification error:", error);

      toast.error("Failed to verify payment");

      setIsProcessing(false);

      setShowPaystackModal(false);

    }

  };



  const handlePaystackClose = () => {

    setShowPaystackModal(false);

    setIsProcessing(false);

  };



  if (session.isPending) {

    return (

      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

        <div className="container mx-auto px-4 max-w-4xl">

          <div className="text-center space-y-4">

            <Skeleton className="h-12 w-64 mx-auto" />

            <Skeleton className="h-4 w-48 mx-auto" />

          </div>

        </div>

      </div>

    );

  }



  // Require authentication

  if (!session.data?.user) {

    return (

      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

        <div className="container mx-auto px-4 max-w-4xl">

          <Card className="glass-card border-0 rounded-2xl max-w-md mx-auto">

            <CardHeader className="text-center">

              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">

                <LogIn className="h-8 w-8 text-primary" />

              </div>

              <CardTitle className="text-2xl font-bold">Login Required</CardTitle>

            </CardHeader>

            <CardContent className="text-center space-y-4">

              <p className="text-muted-foreground">

                You need to be logged in to place an order. Please sign in or create an account to continue.

              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">

                <Button asChild size="lg">

                  <Link href="/login?redirect=/checkout">

                    Log In

                  </Link>

                </Button>

                <Button asChild variant="outline" size="lg">

                  <Link href="/signup?redirect=/checkout">

                    Sign Up

                  </Link>

                </Button>

              </div>

              <Button variant="ghost" asChild className="mt-4">

                <Link href="/cart">

                  <ArrowLeft className="mr-2 h-4 w-4" />

                  Back to Cart

                </Link>

              </Button>

            </CardContent>

          </Card>

        </div>

      </div>

    );

  }



  if (cartItems.length === 0 && !orderPlaced) {

    return (

      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

        <div className="container mx-auto px-4 max-w-4xl">

          <div className="text-center">

            <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>

            <p className="text-muted-foreground mb-8">Add some items to your cart before checkout.</p>

            <Button asChild>

              <Link href="/">

                <ArrowLeft className="mr-2 h-4 w-4" />

                Continue Shopping

              </Link>

            </Button>

          </div>

        </div>

      </div>

    );

  }



  if (orderPlaced) {

    return (

      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

        <div className="container mx-auto px-4 max-w-4xl">

          <div className="text-center">

            <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-6" />

            <h1 className="text-4xl font-bold text-green-600 mb-4">Order Placed Successfully!</h1>

            <p className="text-lg text-muted-foreground mb-8">

              Thank you for your purchase. You will receive a confirmation email shortly.

            </p>

            <Button asChild className="bg-green-600 hover:bg-green-700">

              <Link href="/">

                Continue Shopping

              </Link>

            </Button>

          </div>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

      <div className="container mx-auto px-4 max-w-6xl">

        {/* Header */}

        <div className="text-center mb-8">

          <h1 className="text-3xl md:text-4xl font-black mb-2">

            <span className="gradient-cta-text">Checkout</span>

          </h1>

          <p className="text-muted-foreground">Step 2 of 2 - Complete your purchase</p>

        </div>



        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Payment Methods */}

          <div className="lg:col-span-2 space-y-6">

            {/* Back to Cart */}

            <Button variant="ghost" asChild className="mb-4">

              <Link href="/cart">

                <ArrowLeft className="mr-2 h-4 w-4" />

                Back to Cart

              </Link>

            </Button>



            {/* Payment Methods */}

            <Card className="glass-card border-0 rounded-2xl">

              <CardHeader>

                <CardTitle className="text-2xl font-bold flex items-center gap-2">

                  <CreditCard className="h-6 w-6" />

                  Payment Method

                </CardTitle>

              </CardHeader>

              <CardContent>

                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>

                  {/* M-Pesa Option */}

                  <div className="space-y-4">

                    <div className="flex items-center space-x-2 p-4 rounded-lg border-2 border-green-200 bg-green-50">

                      <RadioGroupItem value="mpesa" id="mpesa" />

                      <Label htmlFor="mpesa" className="flex-1 cursor-pointer">

                        <div className="flex items-center gap-3">

                          <div className="p-2 bg-green-600 rounded-lg">

                            <Smartphone className="h-6 w-6 text-white" />

                          </div>

                          <div>

                            <h3 className="font-semibold text-green-800">M-Pesa</h3>

                            <p className="text-sm text-green-600">Pay with your mobile money</p>

                          </div>

                        </div>

                      </Label>

                    </div>



                    {paymentMethod === "mpesa" && (

                      <div className="ml-8 space-y-4 p-4 bg-green-50 rounded-lg">

                        <div>

                          <Label htmlFor="mpesa-phone" className="text-green-800 font-medium">

                            M-Pesa Phone Number

                          </Label>

                          <div className="flex items-center gap-2 mt-2">

                            <Phone className="h-5 w-5 text-green-600" />

                            <Input

                              id="mpesa-phone"

                              type="tel"

                              placeholder="254712345678"

                              value={mpesaPhone}

                              onChange={(e) => setMpesaPhone(e.target.value)}

                              className="flex-1 border-green-200 focus:border-green-400"

                            />

                          </div>

                          <p className="text-sm text-green-600 mt-1">

                            Enter your M-Pesa registered phone number

                          </p>

                        </div>



                        <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-green-200">

                          <Shield className="h-5 w-5 text-green-600 mt-0.5" />

                          <div className="text-sm">

                            <p className="font-medium text-green-800">Secure Payment</p>

                            <p className="text-green-600">

                              You'll receive an M-Pesa prompt on your phone to complete the payment

                            </p>

                          </div>

                        </div>

                      </div>

                    )}

                  </div>



                  {/* Credit Card Option */}

                  <div className="flex items-center space-x-2 p-4 rounded-lg border-2 border-blue-200 bg-blue-50">

                    <RadioGroupItem value="card" id="card" />

                    <Label htmlFor="card" className="flex-1 cursor-pointer">

                      <div className="flex items-center gap-3">

                        <div className="p-2 bg-blue-600 rounded-lg">

                          <CreditCard className="h-6 w-6 text-white" />

                        </div>

                        <div>

                          <h3 className="font-semibold text-blue-800">Credit/Debit Card</h3>

                          <p className="text-sm text-blue-600">Visa, Mastercard, and other cards accepted</p>

                        </div>

                      </div>

                    </Label>

                  </div>



                  {paymentMethod === "card" && (

                    <div className="ml-8 p-4 bg-blue-50 rounded-lg">

                      <div className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200">

                        <Shield className="h-5 w-5 text-blue-600 mt-0.5" />

                        <div className="text-sm">

                          <p className="font-medium text-blue-800">Secure Payment</p>

                          <p className="text-blue-600">

                            Your card details are processed securely. We never store your card information.

                          </p>

                        </div>

                      </div>

                    </div>

                  )}

                </RadioGroup>

              </CardContent>

            </Card>



            {/* Delivery Information */}

            <Card className="glass-card border-0 rounded-2xl">

              <CardHeader className="pb-2 pt-4">

                <CardTitle className="text-base font-semibold flex items-center gap-2">

                  <MapPin className="h-4 w-4" />

                  Delivery Information

                </CardTitle>

              </CardHeader>

              <CardContent className="space-y-2 pb-4">

                <div className="grid grid-cols-2 gap-2">

                  <div className="space-y-0.5">

                    <Label htmlFor="delivery-name" className="text-xs">Full Name</Label>

                    <Input 

                      id="delivery-name" 

                      placeholder="John Doe"

                      value={deliveryInfo.fullName}

                      onChange={(e) => setDeliveryInfo({...deliveryInfo, fullName: e.target.value})}

                      required

                      className="h-8 text-sm"

                    />

                  </div>

                  <div className="space-y-0.5">

                    <Label htmlFor="delivery-phone" className="text-xs">Phone Number</Label>

                    <Input 

                      id="delivery-phone" 

                      placeholder="+254712345678"

                      value={deliveryInfo.phone}

                      onChange={(e) => setDeliveryInfo({...deliveryInfo, phone: e.target.value})}

                      required

                      className="h-8 text-sm"

                    />

                  </div>

                </div>

                <div className="space-y-0.5">

                  <Label htmlFor="delivery-address" className="text-xs">Delivery Address</Label>

                  <Input 

                    id="delivery-address" 

                    placeholder="123 Main Street, Nairobi"

                    value={deliveryInfo.address}

                    onChange={(e) => setDeliveryInfo({...deliveryInfo, address: e.target.value})}

                    required

                    className="h-8 text-sm"

                  />

                </div>

                <div className="grid grid-cols-2 gap-2">

                  <div className="space-y-0.5">

                    <Label htmlFor="delivery-city" className="text-xs">City</Label>

                    <Input 

                      id="delivery-city" 

                      placeholder="Nairobi"

                      value={deliveryInfo.city}

                      onChange={(e) => setDeliveryInfo({...deliveryInfo, city: e.target.value})}

                      required

                      className="h-8 text-sm"

                    />

                  </div>

                  <div className="space-y-0.5">

                    <Label htmlFor="delivery-postal" className="text-xs">Postal Code</Label>

                    <Input 

                      id="delivery-postal" 

                      placeholder="00100"

                      value={deliveryInfo.postalCode}

                      onChange={(e) => setDeliveryInfo({...deliveryInfo, postalCode: e.target.value})}

                      className="h-8 text-sm"

                    />

                  </div>

                </div>

              </CardContent>

            </Card>

          </div>



          {/* Right Column: Order Summary */}

          <div className="lg:col-span-1">

            <Card className="glass-card border-0 rounded-2xl sticky top-36">

              <CardHeader>

                <CardTitle className="text-xl font-bold">Order Summary</CardTitle>

              </CardHeader>

              <CardContent className="space-y-4">

                {/* Order Items */}

                <div className="space-y-3">

                  {cartItems.map((item) => (

                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">

                      <img

                        src={item.image || '/venda-logo.png'}

                        alt={item.name}

                        className="w-12 h-12 rounded-lg object-cover"

                        onError={(e) => {

                          const target = e.target as HTMLImageElement;

                          target.src = '/venda-logo.png';

                        }}

                      />

                      <div className="flex-1">

                        <h4 className="font-medium text-sm">{item.name}</h4>

                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>

                      </div>

                      <div className="text-sm font-semibold">

                        {formatCurrency(item.price * (item.quantity ?? 0))}

                      </div>

                    </div>

                  ))}

                </div>



                <Separator />



                {/* Pricing Breakdown */}

                <div className="space-y-2">

                  <div className="flex justify-between">

                    <span>Subtotal</span>

                    <span>{formatCurrency(subtotal)}</span>

                  </div>

                  <div className="flex justify-between">

                    <span>Transport</span>

                    <span>{formatCurrency(transportCost)}</span>

                  </div>

                  <Separator />

                  <div className="flex justify-between font-bold text-lg">

                    <span>Total</span>

                    <span className="text-green-600">{formatCurrency(total)}</span>

                  </div>

                </div>



                {/* Estimated Delivery */}

                <div className="p-3 bg-green-50 rounded-lg border border-green-200">

                  <div className="flex items-center gap-2 text-green-800">

                    <Clock className="h-4 w-4" />

                    <span className="font-medium text-sm">Estimated Delivery</span>

                  </div>

                  <p className="text-sm text-green-600 mt-1">2-3 business days</p>

                </div>

              </CardContent>

              <CardFooter>

                <Button

                  onClick={paymentMethod === "mpesa" ? handleMpesaPayment : handleCreditCardPayment}

                  disabled={isProcessing || (paymentMethod === "mpesa" && !mpesaPhone)}

                  className={`w-full ${paymentMethod === "mpesa" ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"} text-white font-bold py-3 text-lg rounded-xl transition-all duration-300 hover:scale-105`}

                  size="lg"

                >

                  {isProcessing ? (

                    <div className="flex items-center gap-2">

                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>

                      Processing...

                    </div>

                  ) : (

                    `Pay ${formatCurrency(total)}`

                  )}

                </Button>

              </CardFooter>

            </Card>

          </div>

        </div>

      </div>



      {/* Paystack Payment Modal */}

      {showPaystackModal && session.data?.user?.email && (window as any).pendingOrderId && (

        <PaystackPayment

          email={session.data.user.email}

          amount={total}

          metadata={{

            orderId: (window as any).pendingOrderId,

            customerName: deliveryInfo.fullName,

            items: cartItems.map(item => item.name).join(", "),

          }}

          onSuccess={handlePaystackSuccess}

          onClose={handlePaystackClose}

        />

      )}

    </div>

  );

}



export default function CheckoutPage() {

  const [mounted, setMounted] = useState(false);



  useEffect(() => {

    setMounted(true);

  }, []);



  if (!mounted) {

    return (

      <div className="min-h-screen pt-32 pb-16" style={{ background: '#FAFAFA' }}>

        <div className="container mx-auto px-4 max-w-4xl">

          <div className="text-center space-y-4">

            <Skeleton className="h-12 w-64 mx-auto" />

            <Skeleton className="h-4 w-48 mx-auto" />

          </div>

        </div>

      </div>

    );

  }



  return <CheckoutContent />;

}

