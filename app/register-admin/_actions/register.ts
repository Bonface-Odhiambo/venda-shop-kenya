"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function checkAdminExists() {
  try {
    const adminCount = await prisma.user.count({
      where: {
        role: "ADMIN",
      },
    });

    return { adminExists: adminCount > 0, count: adminCount };
  } catch (error) {
    console.error("Error checking admin existence:", error);
    return { adminExists: true, count: 1 }; // Fail safe - assume admin exists
  }
}

export async function registerAdmin(formData: {
  name: string;
  email: string;
  password: string;
}) {
  try {
    // First check if any admin exists
    const { adminExists } = await checkAdminExists();

    if (adminExists) {
      return {
        success: false,
        error: "Admin user already exists. Only one admin can be registered.",
      };
    }

    // Create the admin user using Better Auth's server-side API
    const user = await auth.api.signUpEmail({
      body: {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      },
    });

    if (!user || !user.user) {
      return {
        success: false,
        error: "Failed to create admin account",
      };
    }

    // Update the user role to ADMIN after creation
    await prisma.user.update({
      where: {
        id: user.user.id,
      },
      data: {
        role: "ADMIN",
        emailVerified: true, // Auto-verify admin email
      },
    });

    return {
      success: true,
      message: "Admin account created successfully!",
    };
  } catch (error) {
    console.error("Error registering admin:", error);
    // If it's a duplicate email error, provide specific message
    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return {
        success: false,
        error: "An account with this email already exists.",
      };
    }
    return {
      success: false,
      error: "Failed to register admin. Please try again.",
    };
  }
}
