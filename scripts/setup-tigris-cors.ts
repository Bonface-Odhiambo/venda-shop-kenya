import { S3Client, PutBucketCorsCommand } from "@aws-sdk/client-s3";
import { config } from "dotenv";
import { resolve } from "path";

/**
 * Script to configure CORS for Tigris S3 bucket
 * Run this script once to set up CORS rules for your bucket
 * 
 * Usage: npx tsx scripts/setup-tigris-cors.ts
 */

// Load environment variables from .env file
config({ path: resolve(__dirname, "../.env") });

async function setupCors() {
  const bucketName = process.env.S3_UPLOADS_BUCKET;
  const endpoint = process.env.S3_UPLOADS_ENDPOINT;
  const region = process.env.S3_UPLOADS_REGION || "auto";
  const accessKeyId = process.env.S3_ACCESS_KEY;
  const secretAccessKey = process.env.S3_SECRET_KEY;

  if (!bucketName || !endpoint || !accessKeyId || !secretAccessKey) {
    console.error("Missing required environment variables:");
    console.error("- S3_UPLOADS_BUCKET");
    console.error("- S3_UPLOADS_ENDPOINT");
    console.error("- S3_ACCESS_KEY");
    console.error("- S3_SECRET_KEY");
    process.exit(1);
  }

  const s3Client = new S3Client({
    region,
    endpoint,
    forcePathStyle: false,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  const corsConfiguration = {
    CORSRules: [
      {
        AllowedHeaders: ["*"], // Allow all headers to avoid issues with AWS SDK
        AllowedMethods: ["GET", "PUT", "POST", "DELETE", "HEAD"],
        AllowedOrigins: [
          "https://www.vendachain.com",
          "https://vendachain.com",
          "http://localhost:3000", // For local development
        ],
        ExposeHeaders: [
          "ETag",
          "x-amz-server-side-encryption",
          "x-amz-request-id",
          "x-amz-id-2",
        ],
        MaxAgeSeconds: 3600,
      },
    ],
  };

  try {
    console.log(`Configuring CORS for bucket: ${bucketName}`);
    
    const command = new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: corsConfiguration,
    });

    await s3Client.send(command);
    
    console.log("✅ CORS configuration applied successfully!");
    console.log("\nCORS Rules:");
    console.log(JSON.stringify(corsConfiguration, null, 2));
  } catch (error) {
    console.error("❌ Error configuring CORS:", error);
    process.exit(1);
  }
}

setupCors();
