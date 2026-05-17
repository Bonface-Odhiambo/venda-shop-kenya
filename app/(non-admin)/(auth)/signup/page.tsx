// src/components/signup-form.tsx

"use client";

import { useState } from "react";

export const dynamic = 'force-dynamic';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link"; // Or your router's Link component
import { authClient } from "@/lib/auth-client"; // Adjust the import based on your auth client setup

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
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

// 1. Define the form schema with Zod
const formSchema = z
  .object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    email: z.string().email({ message: "Please enter a valid email." }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"], // Point the error to the confirmPassword field
  });

export default function SignUpForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const router = useRouter();

  // 2. Initialize the form with React Hook Form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // 3. Define the submit handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    console.log("Form submitted with values:", values);

    // Simulate API call
    const res = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: "/",
      fetchOptions: {
        onSuccess: async () => {
          // Manually send verification email since better-auth callback isn't working
          try {
            const verifyResponse = await fetch("/api/auth/send-verification", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: values.email }),
            });

            if (verifyResponse.ok) {
              toast.success("Account created! Please check your email to verify your account.", {
                duration: 6000,
                description: `We've sent a verification link to ${values.email}`
              });
            } else {
              toast.warning("Account created, but verification email failed to send. Please contact support.");
            }
          } catch (error) {
            console.error("Failed to send verification email:", error);
            toast.warning("Account created, but verification email failed to send. Please contact support.");
          }
          
          // Don't auto-login or redirect - user needs to verify email first
          form.reset();
        },
        onError: (ctx) => {
          console.error("Error during sign up:", ctx.error);
          console.error("Full context:", ctx);
          
          // Handle specific error cases with user-friendly messages
          let errorMessage = "An error occurred during sign up.";
          
          if (ctx.error?.message) {
            const msg = ctx.error.message.toLowerCase();
            
            if (msg.includes("already") || msg.includes("exists") || msg.includes("duplicate")) {
              errorMessage = "This email is already registered. Please login instead or use a different email.";
              toast.error(errorMessage, {
                action: {
                  label: "Go to Login",
                  onClick: () => router.push("/login")
                }
              });
              return;
            } else if (msg.includes("invalid email")) {
              errorMessage = "Please enter a valid email address.";
            } else if (msg.includes("password")) {
              errorMessage = "Password must be at least 8 characters long.";
            } else {
              errorMessage = ctx.error.message;
            }
          }
          
          toast.error(errorMessage);
        },
      },
    });

    setIsSubmitting(false);

    if (res.error) {
      console.error("Error during sign up:", res.error);
      
      // Handle duplicate email error gracefully
      const errorMsg = res.error.message || "";
      if (errorMsg.toLowerCase().includes("already") || 
          errorMsg.toLowerCase().includes("exists") || 
          errorMsg.toLowerCase().includes("duplicate")) {
        toast.error("This email is already registered. Please login instead or use a different email.", {
          action: {
            label: "Go to Login",
            onClick: () => router.push("/login")
          }
        });
      } else {
        toast.error(errorMsg || "An error occurred during sign up.");
      }
    }

    if (res.data) {
      console.log("Sign up successful:", res.data);
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle>Create an Account</CardTitle>
        <CardDescription>
          Join us today! Enter your details to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Name Field */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Email Field */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Password Field */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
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
            {/* Confirm Password Field */}
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="••••••••"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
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
                  Please wait
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          Already have an account?{" "}
          <Link href="/login" className="underline font-semibold">
            Sign In
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
