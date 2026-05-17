import "server-only";

import { S3Client } from "@aws-sdk/client-s3";
import { env } from "@/env";

export const S3 = new S3Client({
  region: env.S3_UPLOADS_REGION,
  endpoint: env.S3_UPLOADS_ENDPOINT,
  forcePathStyle: false,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY,
    secretAccessKey: env.S3_SECRET_KEY,
  },
  // Disable request checksums to avoid CORS issues with Tigris
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});
