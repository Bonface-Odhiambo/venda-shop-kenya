import { NextResponse } from "next/server";
import { sendOTPEmail } from "@/lib/otp-service";
import { rateLimit, RateLimits, getIdentifier } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Rate limit OTP requests (3 per minute per email)
    const identifier = `otp:${email}`;
    const rateLimitResult = await rateLimit(identifier, RateLimits.otp);

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many OTP requests. Please try again later." },
        { status: 429 }
      );
    }

    const result = await sendOTPEmail({ email });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send OTP" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully to your email"
    });
  } catch (error) {
    console.error("Error sending OTP:", error);
    return NextResponse.json(
      { error: "An error occurred while sending OTP" },
      { status: 500 }
    );
  }
}
