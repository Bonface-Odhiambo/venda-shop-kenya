import { S3Client, GetBucketCorsCommand, CORSRule } from "@aws-sdk/client-s3";
import { config } from "dotenv";
import { resolve } from "path";

/**
 * Script to verify CORS configuration for Tigris S3 bucket
 * Run this script to check if CORS rules are correctly applied
 * 
 * Usage: npx tsx scripts/verify-cors.ts
 */

// Load environment variables from .env file
config({ path: resolve(__dirname, "../.env") });

async function verifyCors() {
  const bucketName = process.env.S3_UPLOADS_BUCKET;
  const endpoint = process.env.S3_UPLOADS_ENDPOINT;
  const region = process.env.S3_UPLOADS_REGION || "auto";
  const accessKeyId = process.env.S3_ACCESS_KEY;
  const secretAccessKey = process.env.S3_SECRET_KEY;

  if (!bucketName || !endpoint || !accessKeyId || !secretAccessKey) {
    console.error("❌ Missing required environment variables:");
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

  try {
    console.log(`\n🔍 Checking CORS configuration for bucket: ${bucketName}`);
    console.log(`📍 Endpoint: ${endpoint}\n`);
    
    const command = new GetBucketCorsCommand({
      Bucket: bucketName,
    });

    const response = await s3Client.send(command);
    
    if (!response.CORSRules || response.CORSRules.length === 0) {
      console.log("⚠️  No CORS rules found for this bucket");
      console.log("\nTo apply CORS configuration, run:");
      console.log("  pnpm run setup-cors");
      console.log("  or");
      console.log("  pnpm run apply-cors");
      process.exit(1);
    }

    console.log("✅ CORS configuration found!\n");
    console.log("📋 CORS Rules:");
    console.log("═".repeat(60));
    
    response.CORSRules.forEach((rule: CORSRule, index: number) => {
      console.log(`\nRule ${index + 1}:`);
      console.log("─".repeat(60));
      
      if (rule.AllowedOrigins) {
        console.log("\n  Allowed Origins:");
        rule.AllowedOrigins.forEach((origin: string) => {
          console.log(`    ✓ ${origin}`);
        });
      }
      
      if (rule.AllowedMethods) {
        console.log("\n  Allowed Methods:");
        rule.AllowedMethods.forEach((method: string) => {
          console.log(`    ✓ ${method}`);
        });
      }
      
      if (rule.AllowedHeaders) {
        console.log("\n  Allowed Headers:");
        rule.AllowedHeaders.forEach((header: string) => {
          console.log(`    ✓ ${header}`);
        });
      }
      
      if (rule.ExposeHeaders) {
        console.log("\n  Exposed Headers:");
        rule.ExposeHeaders.forEach((header: string) => {
          console.log(`    ✓ ${header}`);
        });
      }
      
      if (rule.MaxAgeSeconds) {
        console.log(`\n  Max Age: ${rule.MaxAgeSeconds} seconds (${Math.floor(rule.MaxAgeSeconds / 60)} minutes)`);
      }
    });
    
    console.log("\n" + "═".repeat(60));
    console.log("\n✅ CORS is properly configured!");
    console.log("\n📝 Next steps:");
    console.log("  1. Test file upload from your application");
    console.log("  2. Check browser console for CORS errors");
    console.log("  3. Verify uploads work on both localhost and production");
    
  } catch (error: any) {
    if (error.name === "NoSuchCORSConfiguration") {
      console.error("❌ No CORS configuration found for this bucket");
      console.log("\n📝 To apply CORS configuration, run:");
      console.log("  pnpm run setup-cors");
      console.log("  or");
      console.log("  pnpm run apply-cors");
    } else {
      console.error("❌ Error verifying CORS:", error.message);
      console.error("\nFull error:", error);
    }
    process.exit(1);
  }
}

verifyCors();
