import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { token, email } = await req.json();

    if (!token || !email) {
      return NextResponse.json(
        { error: "Token and email are required" },
        { status: 400 }
      );
    }

    console.log("🔍 Verifying email:", email);
    console.log("Token received: [REDACTED]");

    // Find verification record
    const verification = await prisma.verification.findFirst({
      where: {
        identifier: email,
        value: token,
        expiresAt: {
          gte: new Date()
        }
      }
    });

    if (!verification) {
      console.error("❌ Invalid or expired verification token");
      return NextResponse.json(
        { error: "Invalid or expired verification link. Please request a new one." },
        { status: 400 }
      );
    }

    // Update user's emailVerified status
    const user = await prisma.user.update({
      where: { email },
      data: { emailVerified: true },
      select: { id: true, email: true, name: true }
    });

    // Delete used verification token
    await prisma.verification.delete({
      where: { id: verification.id }
    });

    console.log("✅ Email verified successfully for:", email);

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error("❌ Email verification error:", error);
    return NextResponse.json(
      { error: "An error occurred during verification" },
      { status: 500 }
    );
  }
}
