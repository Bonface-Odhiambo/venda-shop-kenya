import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/s3-client";
import { env } from "@/env";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const key = searchParams.get("key");

  try {
    // Verbose debug logging removed - use Sentry for diagnostics

    if (!key || key.trim() === "") {
      console.error("[Image Proxy] Missing or empty key parameter");
      console.error("[Image Proxy] Full URL:", request.url);
      console.error("[Image Proxy] All params:", Object.fromEntries(searchParams.entries()));
      return NextResponse.json(
        { error: "Missing key parameter" },
        { status: 400 }
      );
    }

    

    // Generate signed URL valid for 1 hour
    const command = new GetObjectCommand({
      Bucket: env.S3_UPLOADS_BUCKET,
      Key: key,
    });

    const signedUrl = await getSignedUrl(S3, command, {
      expiresIn: 3600, // 1 hour
    });

    console.log("[Image Proxy] Successfully generated signed URL");
    console.log("[Image Proxy] Fetching image from signed URL");
    
    // Fetch the image from S3 and return it directly
    // This avoids issues with Next.js Image optimization not handling redirects properly
    const imageResponse = await fetch(signedUrl);
    
    if (!imageResponse.ok) {
      console.error("[Image Proxy] Failed to fetch image from S3:", imageResponse.status);
      return NextResponse.json(
        { error: "Failed to fetch image from storage" },
        { status: 500 }
      );
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const contentType = imageResponse.headers.get("content-type") || "image/jpeg";
    
    console.log("[Image Proxy] Successfully fetched image, returning with content-type:", contentType);
    
    // Return the image with proper headers
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[Image Proxy] Error generating signed URL:", error);
    console.error("[Image Proxy] Error details:", {
      message: error instanceof Error ? error.message : "Unknown error",
      bucket: env.S3_UPLOADS_BUCKET,
      key: key,
    });
    return NextResponse.json(
      { 
        error: "Failed to generate signed URL",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
