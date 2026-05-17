"use server";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { S3 } from "@/lib/s3-client";
import { slugifyWithTimestamp } from "@/lib/slug";
import { env } from "@/env";

const uploadRequestSchema = z.object({
  filename: z.string(),
  contentType: z.string(),
  size: z.number(),
});

type UploadResponse =
  | {
      message: string;
      success: true;
      data: {
        presignedUrl: string;
        key: string;
      };
    }
  | {
      message: string;
      success: false;
      data?: never;
    };

export async function generateUploadUrl({
  filename,
  contentType,
  size,
}: z.infer<typeof uploadRequestSchema>): Promise<UploadResponse> {
  try {
    const validation = uploadRequestSchema.safeParse({
      filename,
      contentType,
      size,
    });

    if (!validation.success) {
      return {
        message: "Invalid request parameters",
        success: false,
      };
    }

    const {
      filename: validatedFilename,
      contentType: validatedContentType,
      size: validatedSize,
    } = validation.data;

    const uniqueKey = slugifyWithTimestamp(validatedFilename);

    const command = new PutObjectCommand({
      Bucket: env.S3_UPLOADS_BUCKET,
      Key: uniqueKey,
      ContentType: validatedContentType,
      ContentLength: validatedSize,
      // Explicitly set ChecksumAlgorithm to undefined to prevent automatic checksum
      ChecksumAlgorithm: undefined,
    });

    const presignedUrl = await getSignedUrl(S3, command, {
      expiresIn: 360, // URL expires in 6 minutes
      // Exclude checksum parameters from the signed URL to avoid CORS issues
      unhoistableHeaders: new Set([
        "x-amz-checksum-crc32",
        "x-amz-sdk-checksum-algorithm",
      ]),
    });

    return {
      message: "Upload URL generated successfully",
      success: true,
      data: {
        presignedUrl,
        key: uniqueKey,
      },
    };
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return {
      message: "Unable to initialize file upload. Please try again.",
      success: false,
    };
  }
}
