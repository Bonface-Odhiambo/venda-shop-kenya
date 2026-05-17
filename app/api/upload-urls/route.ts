import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateUploadUrl } from "@/actions/s3/presigned-url";
import { env } from "@/env";

const uploadRequestSchema = z.object({
  images: z.array(
    z.object({
      filename: z.string(),
      contentType: z.string(),
      size: z.number(),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = uploadRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid request parameters",
          details: validation.error.issues,
        },
        { status: 400 }
      );
    }

    const { images } = validation.data;

    if (images.length === 0) {
      return NextResponse.json(
        { error: "At least one image is required" },
        { status: 400 }
      );
    }

    if (images.length > 5) {
      return NextResponse.json(
        { error: "Maximum 5 images allowed" },
        { status: 400 }
      );
    }

    // Generate presigned URLs for all images
    const uploadUrls = [];
    for (const image of images) {
      const result = await generateUploadUrl({
        filename: image.filename,
        contentType: image.contentType,
        size: image.size,
      });

      if (!result.success) {
        return NextResponse.json({ error: result.message }, { status: 500 });
      }

      uploadUrls.push({
        filename: image.filename,
        presignedUrl: result.data.presignedUrl,
        key: result.data.key,
        url: `/api/image-proxy?key=${encodeURIComponent(result.data.key)}`,
      });
    }

    return NextResponse.json({
      uploadUrls,
    });
  } catch (error) {
    console.error("Error generating upload URLs:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URLs" },
      { status: 500 }
    );
  }
}