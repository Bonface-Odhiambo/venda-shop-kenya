"use server";

import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { S3 } from "@/lib/s3-client";
import { env } from "@/env";

type DeleteResponse =
  | {
      message: string;
      success: true;
      data: {
        deletedKey: string;
      };
    }
  | {
      message: string;
      success: false;
      data?: never;
    };

export async function deleteFile(key: string): Promise<DeleteResponse> {
  try {
    if (!key || typeof key !== "string") {
      return {
        message: "Missing or invalid object key",
        success: false,
      };
    }

    const command = new DeleteObjectCommand({
      Bucket: env.S3_UPLOADS_BUCKET,
      Key: key,
    });

    await S3.send(command);

    return {
      message: "File deleted successfully",
      success: true,
      data: {
        deletedKey: key,
      },
    };
  } catch (error) {
    console.error("Error deleting file:", error);
    return {
      message: "Failed to delete file",
      success: false,
    };
  }
}