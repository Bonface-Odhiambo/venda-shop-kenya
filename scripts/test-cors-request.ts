/**
 * Test script to make an actual HTTP request to Tigris
 * and see what CORS headers are returned
 */

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(__dirname, "../.env") });

async function testCorsRequest() {
  const bucket = process.env.S3_UPLOADS_BUCKET!;
  const endpoint = process.env.S3_UPLOADS_ENDPOINT!;
  const accessKeyId = process.env.S3_ACCESS_KEY!;
  const secretAccessKey = process.env.S3_SECRET_KEY!;

  const s3Client = new S3Client({
    region: "auto",
    endpoint,
    forcePathStyle: false,
    credentials: { accessKeyId, secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });

  // Generate a presigned URL
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: "test-cors-" + Date.now() + ".txt",
    ContentType: "text/plain",
    ContentLength: 10,
    ChecksumAlgorithm: undefined,
  });

  const presignedUrl = await getSignedUrl(s3Client, command, {
    expiresIn: 360,
    unhoistableHeaders: new Set([
      "x-amz-checksum-crc32",
      "x-amz-sdk-checksum-algorithm",
      "x-amz-content-sha256",
    ]),
    signableHeaders: new Set(["host", "content-type", "content-length"]),
  });

  console.log("\n=== Testing CORS Request ===\n");
  console.log("Presigned URL:", presignedUrl);
  console.log("\nMaking OPTIONS preflight request...\n");

  // Make an OPTIONS request to test CORS
  try {
    const response = await fetch(presignedUrl, {
      method: "OPTIONS",
      headers: {
        "Origin": "http://localhost:3000",
        "Access-Control-Request-Method": "PUT",
        "Access-Control-Request-Headers": "content-type",
      },
    });

    console.log("Response Status:", response.status);
    console.log("Response Headers:");
    response.headers.forEach((value, key) => {
      console.log(`  ${key}: ${value}`);
    });

    const corsHeaders = {
      "access-control-allow-origin": response.headers.get("access-control-allow-origin"),
      "access-control-allow-methods": response.headers.get("access-control-allow-methods"),
      "access-control-allow-headers": response.headers.get("access-control-allow-headers"),
      "access-control-max-age": response.headers.get("access-control-max-age"),
    };

    console.log("\nCORS Headers:");
    console.log(JSON.stringify(corsHeaders, null, 2));

    if (!corsHeaders["access-control-allow-origin"]) {
      console.log("\n❌ PROBLEM: No Access-Control-Allow-Origin header!");
      console.log("This means CORS is not configured properly on the bucket.");
    } else {
      console.log("\n✅ CORS headers are present!");
    }
  } catch (error: any) {
    console.error("\n❌ Error making request:", error.message);
  }
}

testCorsRequest();
