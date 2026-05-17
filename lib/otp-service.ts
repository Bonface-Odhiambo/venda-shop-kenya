/**
 * OTP Service for Email-based Authentication
 * Generates, stores, and verifies OTPs for secure login
 */

import { prisma } from "./prisma";
import { resend } from "./resend";
import { otpEmailHtml } from "./emailTemplates";

const OTP_EXPIRY_MINUTES = 10;
const OTP_LENGTH = 6;

/**
 * Generate a random numeric OTP
 */
export function generateOTP(length: number = OTP_LENGTH): string {
  const digits = "0123456789";
  let otp = "";
  
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }
  
  return otp;
}

/**
 * Send OTP via email to user
 */
export async function sendOTPEmail(data: {
  email: string;
  name?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true, name: true, email: true }
    });

    if (!user) {
      return { success: false, error: "No account found with this email address" };
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Store OTP in database (delete any existing OTPs for this user first)
    await prisma.oTP.deleteMany({
      where: { userId: user.id }
    });

    await prisma.oTP.create({
      data: {
        userId: user.id,
        code: otp,
        expiresAt,
        type: "LOGIN"
      }
    });

    // Send OTP via email
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
      to: [user.email],
      subject: "🔐 Your Venda Shop Kenya Login Code",
      html: otpEmailHtml({
        name: user.name,
        otp,
        expiryMinutes: OTP_EXPIRY_MINUTES
      })
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    return { success: false, error: "Failed to send OTP. Please try again." };
  }
}

/**
 * Verify OTP and return user if valid
 */
export async function verifyOTP(data: {
  email: string;
  otp: string;
}): Promise<{ success: boolean; userId?: string; error?: string }> {
  try {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true }
    });

    if (!user) {
      return { success: false, error: "Invalid email or OTP" };
    }

    // Find valid OTP
    const otpRecord = await prisma.oTP.findFirst({
      where: {
        userId: user.id,
        code: data.otp,
        type: "LOGIN",
        expiresAt: {
          gte: new Date()
        },
        used: false
      }
    });

    if (!otpRecord) {
      return { success: false, error: "Invalid or expired OTP" };
    }

    // Mark OTP as used
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { used: true }
    });

    return { success: true, userId: user.id };
  } catch (error) {
    console.error("Failed to verify OTP:", error);
    return { success: false, error: "Failed to verify OTP. Please try again." };
  }
}

/**
 * Clean up expired OTPs (should be run periodically)
 */
export async function cleanupExpiredOTPs(): Promise<number> {
  const result = await prisma.oTP.deleteMany({
    where: {
      expiresAt: {
        lt: new Date()
      }
    }
  });

  return result.count;
}
