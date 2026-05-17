import { NextResponse } from "next/server";

import { verifyOTP } from "@/lib/otp-service";

import { prisma } from "@/lib/prisma";

import { auth } from "@/lib/auth-server";



export async function POST(req: Request) {

  try {

    console.log("🔐 OTP verification request received");

    const { email, otp } = await req.json();

    console.log("📧 Request data:", { email, otp: otp?.slice(0, 2) + "..." });



    if (!email || !otp) {

      console.log("❌ Missing email or OTP");
      return NextResponse.json(

        { error: "Email and OTP are required" },

        { status: 400 }

      );

    }



    // Verify OTP

    console.log("🔍 Verifying OTP...");
    const result = await verifyOTP({ email, otp });

    console.log("✅ OTP verification result:", result);



    if (!result.success || !result.userId) {

      return NextResponse.json(

        { error: result.error || "Invalid OTP" },

        { status: 400 }

      );

    }



    // Get user details

    console.log("👤 Looking up user with ID:", result.userId);
    const user = await prisma.user.findUnique({

      where: { id: result.userId },

      select: {

        id: true,

        email: true,

        name: true,

        role: true,

        emailVerified: true,

        sellerStatus: true,

        deliveryPersonStatus: true,

        storeName: true,

        phoneNumber: true,

        image: true,

        createdAt: true,

        updatedAt: true,

      }

    });

    console.log("✅ User found:", { id: user?.id, email: user?.email, role: user?.role });



    if (!user) {

      console.log("❌ User not found with ID:", result.userId);
      return NextResponse.json(

        { error: "User not found" },

        { status: 404 }

      );

    }



    console.log("🔐 Creating OTP session for user:", user.email);



    // Use Better Auth's internal adapter to create a properly signed session

    // Access the internal adapter through the auth instance

    console.log("🔍 Getting internal adapter...");
    const internalAdapter = (auth as any).options.database;

    if (!internalAdapter) {
      console.error("❌ Internal adapter not found");
      throw new Error("Internal adapter not available");
    }

    console.log("✅ Internal adapter found, creating session...");
    
    // Create session using Better Auth's internal adapter

    const session = await internalAdapter.create({

      model: "session",

      data: {

        userId: user.id,

        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days

        ipAddress: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined,

        userAgent: req.headers.get("user-agent") || undefined,

      }

    });



    console.log("✅ Session created in database:", session.id);



    // Create response

    const response = NextResponse.json({

      user: {

        id: user.id,

        email: user.email,

        name: user.name,

        role: user.role,

        sellerStatus: user.sellerStatus,

        deliveryPersonStatus: user.deliveryPersonStatus,

        storeName: user.storeName,

        phoneNumber: user.phoneNumber,

        emailVerified: user.emailVerified,

        image: user.image,

        createdAt: user.createdAt,

        updatedAt: user.updatedAt,

      },

    });



    // Generate properly signed cookie using Better Auth's getCookie

    // This ensures the cookie is cryptographically signed and recognized by Better Auth

    const cookieString = (auth as any).getCookie({ session, user });

    

    if (cookieString) {

      // Parse the cookie string and set it properly

      const cookieParts = cookieString.split(';');

      const [nameValue] = cookieParts[0].split('=');

      const cookieValue = cookieParts[0].substring(nameValue.length + 1);

      

      response.cookies.set({

        name: "better-auth.session_token",

        value: cookieValue,

        httpOnly: true,

        secure: process.env.NODE_ENV === "production",

        sameSite: "lax",

        maxAge: 30 * 24 * 60 * 60, // 30 days in seconds

        path: "/",

      });



      console.log("🍪 Properly signed session cookie set using Better Auth's getCookie");
        console.log("🔍 Cookie details:", { name: "better-auth.session_token", value: cookieValue?.slice(0, 20) + "..." });

    } else {

      // Fallback to manual cookie setting if getCookie doesn't work

      response.cookies.set({

        name: "better-auth.session_token",

        value: session.token,

        httpOnly: true,

        secure: process.env.NODE_ENV === "production",

        sameSite: "lax",

        maxAge: 30 * 24 * 60 * 60,

        path: "/",

      });



      console.log("🍪 Session cookie set (fallback): [REDACTED]");
        console.log("🔍 Fallback cookie details:", { name: "better-auth.session_token", value: session.token?.slice(0, 20) + "..." });

    }



    return response;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : 'No stack trace';

    console.error("Error verifying OTP:", error);
    console.error("Error stack:", errorStack);
    console.error("Error message:", errorMessage);
    console.error("Error type:", typeof error);

    return NextResponse.json(
      { 
        error: "An error occurred while verifying OTP",
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }

    );

  }

}

