import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resend } from "@/lib/resend";
import { verifyEmailHtml } from "@/lib/emailTemplates";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, emailVerified: true }
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if (user.emailVerified) {
      return NextResponse.json(
        { error: "Email already verified" },
        { status: 400 }
      );
    }

    // Generate verification token
    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store verification token
    await prisma.verification.create({
      data: {
        id: crypto.randomUUID(),
        identifier: email,
        value: token,
        expiresAt,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    });

    // Build verification URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;

    console.log("📧 Sending verification email manually...");
    console.log("To:", email);
    console.log("Verify URL:", verifyUrl);

    // Send verification email via Resend
    const result = await resend.emails.send({
      from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
      to: [email],
      subject: "Confirm your Vendachain email",
      html: verifyEmailHtml(verifyUrl),
    });

    console.log("✅ Verification email sent successfully!");
    console.log("📬 Resend response:", result);

    return NextResponse.json({
      success: true,
      message: "Verification email sent successfully"
    });
  } catch (error) {
    console.error("❌ Failed to send verification email:", error);
    return NextResponse.json(
      { error: "Failed to send verification email" },
      { status: 500 }
    );
  }
}
