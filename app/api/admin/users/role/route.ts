import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId, role } = await request.json();

    // Validate the role
    const validRoles = ["BUYER", "SELLER", "DELIVERY_PERSON", "ADMIN"];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Don't allow changing your own role
    if (userId === session.user.id) {
      return NextResponse.json(
        {
          error: "You cannot change your own role",
        },
        { status: 400 }
      );
    }

    // Get the user to check if they exist
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Update the user role
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        role: role as any,
        // Reset status fields when changing role
        ...(role !== "SELLER" && { sellerStatus: null }),
        ...(role !== "DELIVERY_PERSON" && { deliveryPersonStatus: null }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Successfully changed ${existingUser.name}'s role from ${existingUser.role} to ${role}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error updating user role:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
