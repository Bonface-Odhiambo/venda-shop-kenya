"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface PaystackPaymentProps {
  email: string;
  amount: number;
  metadata?: Record<string, any>;
  onSuccess: (reference: string) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    PaystackPop: any;
  }
}

export function PaystackPayment({
  email,
  amount,
  metadata,
  onSuccess,
  onClose,
}: PaystackPaymentProps) {
  // Get the public key from environment
  const publicKey = typeof window !== 'undefined' 
    ? (window as any).NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY
    : process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const initializePayment = async () => {
    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount,
          metadata,
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Get public key from the API response or use the one from data
        const paystackKey = data.data.publicKey || publicKey;
        
        if (!paystackKey) {
          toast.error("Payment configuration error. Please contact support.");
          onClose();
          return;
        }

        const handler = window.PaystackPop.setup({
          key: paystackKey,
          email,
          amount: Math.round(amount * 100),
          currency: "KES",
          ref: data.data.reference,
          metadata: metadata || {},
          onClose: () => {
            toast.info("Payment window closed");
            onClose();
          },
          callback: (response: any) => {
            toast.success("Payment successful! Verifying...");
            onSuccess(response.reference);
          },
        });

        handler.openIframe();
      } else {
        toast.error(data.message || "Failed to initialize payment");
        onClose();
      }
    } catch (error) {
      console.error("Payment initialization error:", error);
      toast.error("Failed to initialize payment");
      onClose();
    }
  };

  useEffect(() => {
    if (window.PaystackPop) {
      initializePayment();
    } else {
      const checkPaystack = setInterval(() => {
        if (window.PaystackPop) {
          clearInterval(checkPaystack);
          initializePayment();
        }
      }, 100);

      return () => clearInterval(checkPaystack);
    }
  }, []);

  return null;
}
