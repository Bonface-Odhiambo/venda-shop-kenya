// src/components/signin-form.tsx

"use client";

import { useState } from "react";

export const dynamic = 'force-dynamic';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

// 1. Define the validation schemas with Zod
const passwordFormSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  password: z.string().min(1, {
    message: "Password is required.",
  }),
});

const otpEmailSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
});

const otpVerifySchema = z.object({
  otp: z.string().length(6, {
    message: "OTP must be 6 digits.",
  }),
});

export default function SignInForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const router = useRouter();

  // 2. Initialize the forms with React Hook Form
  const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const otpEmailForm = useForm<z.infer<typeof otpEmailSchema>>({
    resolver: zodResolver(otpEmailSchema),
    defaultValues: {
      email: "",
    },
  });

  const otpVerifyForm = useForm<z.infer<typeof otpVerifySchema>>({
    resolver: zodResolver(otpVerifySchema),
    defaultValues: {
      otp: "",
    },
  });

  // Helper function to handle user redirection based on role
  function handleUserRedirect(user: any) {
    router.refresh();
    
    if (user?.role === "ADMIN") {
      toast.success("Welcome back, Admin!");
      router.push("/admin");
    } else if (user?.role === "SELLER") {
      if (user.sellerStatus === "APPROVED") {
        toast.success("Welcome back to your seller dashboard!");
        router.push("/seller");
      } else if (user.sellerStatus === "PENDING") {
        toast.info("Your seller account is pending approval");
        router.push("/seller");
      } else if (user.sellerStatus === "SUSPENDED") {
        toast.error("Your seller account is suspended");
        router.push("/seller");
      } else {
        toast.info("Complete your seller registration");
        router.push("/become-seller");
      }
    } else if (user?.role === "DELIVERY_PERSON") {
      if (user.deliveryPersonStatus === "APPROVED") {
        toast.success("Welcome back to your delivery dashboard!");
        router.push("/delivery-partner");
      } else if (user.deliveryPersonStatus === "PENDING") {
        toast.info("Your delivery partner account is pending approval");
        router.push("/");
      } else if (user.deliveryPersonStatus === "SUSPENDED") {
        toast.error("Your delivery partner account is suspended");
        router.push("/");
      } else {
        toast.info("Complete your delivery partner registration");
        router.push("/become-delivery-person");
      }
    } else {
      toast.success("Welcome back!");
      router.push("/");
    }
  }

  // 3. Define the password submission handler
  async function onPasswordSubmit(values: z.infer<typeof passwordFormSchema>) {
    setIsSubmitting(true);

    try {
      const result = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (result.data && result.data.user) {
        const user = result.data.user as any;
        
        // Debug: Log user data to identify issues
        console.log("Login successful - User data:", user);
        
        // Check if user has required properties
        if (!user.id) {
          console.error("User ID is missing:", user);
          toast.error("Login failed: Invalid user data");
          setIsSubmitting(false);
          return;
        }
        
        toast.success("Login successful! Redirecting...");
        
        // Determine redirect URL based on user role
        let redirectUrl = "/";
        
        if (user?.role === "ADMIN") {
          redirectUrl = "/admin";
        } else if (user?.role === "SELLER") {
          if (user?.sellerStatus === "APPROVED" || user?.sellerStatus === "PENDING" || user?.sellerStatus === "SUSPENDED") {
            redirectUrl = "/seller";
          } else {
            redirectUrl = "/become-seller";
          }
        } else if (user?.role === "DELIVERY_PERSON") {
          if (user?.deliveryPersonStatus === "APPROVED") {
            redirectUrl = "/delivery-partner";
          } else if (user?.deliveryPersonStatus === "PENDING" || user?.deliveryPersonStatus === "SUSPENDED") {
            redirectUrl = "/";
          } else {
            redirectUrl = "/become-delivery-person";
          }
        }
        
        console.log("Redirecting to:", redirectUrl, "for user role:", user?.role);
        
        // Wait for session to be established
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Try router.push first, then fallback to window.location
        try {
          router.push(redirectUrl);
        } catch (error) {
          console.error("Router navigation failed, using window.location:", error);
          window.location.href = redirectUrl;
        }
      } else {
        console.error("Login failed - No user data in result:", result);
        
        // Check if error is due to unverified email
        if (result.error?.code === 'INVALID_EMAIL_OR_PASSWORD') {
          toast.error("Invalid email or password. Please check your credentials or verify your email.");
        } else {
          toast.error("Sign in failed. Please try again.");
        }
        setIsSubmitting(false);
      }
    } catch (error: any) {
      toast.error(
        `Sign in failed: ${error?.message || "Unknown error"}`
      );
      setIsSubmitting(false);
    }
  }

  // 4. Define the OTP email submission handler
  async function onOtpEmailSubmit(values: z.infer<typeof otpEmailSchema>) {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpEmail(values.email);
        setOtpSent(true);
        toast.success("OTP sent to your email! Check your inbox.");
      } else {
        toast.error(data.error || "Failed to send OTP");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    }

    setIsSubmitting(false);
  }

  // 5. Define the OTP verification handler
  async function onOtpVerifySubmit(values: z.infer<typeof otpVerifySchema>) {
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, otp: values.otp }),
      });

      const data = await response.json();

      if (response.ok && data.user) {
        // Debug: Log user data to identify issues
        console.log("OTP Login successful - User data:", data.user);
        
        // Check if user has required properties
        if (!data.user.id) {
          console.error("User ID is missing in OTP login:", data.user);
          toast.error("Login failed: Invalid user data");
          setIsSubmitting(false);
          return;
        }
        
        toast.success("Login successful! Redirecting...");
        
        // Determine redirect URL based on user role
        let redirectUrl = "/";
        
        if (data.user.role === "ADMIN") {
          redirectUrl = "/admin";
        } else if (data.user.role === "SELLER") {
          if (data.user.sellerStatus === "APPROVED" || data.user.sellerStatus === "PENDING" || data.user.sellerStatus === "SUSPENDED") {
            redirectUrl = "/seller";
          } else {
            redirectUrl = "/become-seller";
          }
        } else if (data.user.role === "DELIVERY_PERSON") {
          if (data.user.deliveryPersonStatus === "APPROVED") {
            redirectUrl = "/delivery-partner";
          } else if (data.user.deliveryPersonStatus === "PENDING" || data.user.deliveryPersonStatus === "SUSPENDED") {
            redirectUrl = "/";
          } else {
            redirectUrl = "/become-delivery-person";
          }
        }
        
        console.log("OTP Redirecting to:", redirectUrl, "for user role:", data.user?.role);
        
        // Wait for session to be established
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Try router.push first, then fallback to window.location
        try {
          router.push(redirectUrl);
        } catch (error) {
          console.error("OTP Router navigation failed, using window.location:", error);
          window.location.href = redirectUrl;
        }
      } else {
        console.error("OTP Login failed - Response:", response, "Data:", data);
        toast.error(data.error || "Invalid OTP");
        setIsSubmitting(false);
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>Sign In</CardTitle>
        <CardDescription>
          Welcome back! Choose your preferred login method.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="password" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="password" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Password
            </TabsTrigger>
            <TabsTrigger value="otp" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email OTP
            </TabsTrigger>
          </TabsList>

          {/* Password Login Tab */}
          <TabsContent value="password">
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
                {/* Email Field */}
                <FormField
                  control={passwordForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Password Field */}
                <FormField
                  control={passwordForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>Password</FormLabel>
                        <Link
                          href="/forgot-password"
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>

                {/* Resend Verification Email */}
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Didn't receive verification email?
                  </p>
                  <Link
                    href="/api/auth/send-verification"
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Resend Verification Email
                  </Link>
                </div>
              </form>
            </Form>
          </TabsContent>

          {/* OTP Login Tab */}
          <TabsContent value="otp">
            {!otpSent ? (
              <Form {...otpEmailForm}>
                <form onSubmit={otpEmailForm.handleSubmit(onOtpEmailSubmit)} className="space-y-6">
                  <FormField
                    control={otpEmailForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      "Send OTP"
                    )}
                  </Button>
                </form>
              </Form>
            ) : (
              <Form {...otpVerifyForm}>
                <form onSubmit={otpVerifyForm.handleSubmit(onOtpVerifySubmit)} className="space-y-6">
                  <div className="text-sm text-center text-muted-foreground mb-4">
                    We've sent a 6-digit code to <strong>{otpEmail}</strong>
                  </div>

                  <FormField
                    control={otpVerifyForm.control}
                    name="otp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Enter OTP</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="123456"
                            maxLength={6}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Sign In"
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      setOtpSent(false);
                      otpVerifyForm.reset();
                    }}
                  >
                    Use different email
                  </Button>
                </form>
              </Form>
            )}
          </TabsContent>
        </Tabs>

        {/* Sign Up Link */}
        <div className="mt-6 text-center text-sm">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-primary hover:underline"
          >
            Sign Up
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
