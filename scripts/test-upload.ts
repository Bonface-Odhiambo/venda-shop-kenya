import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "dotenv";
import { resolve } from "path";

/**
 * Script to test presigned URL generation
 * This helps debug upload issues
 */

// Load environment variables
config({ path: resolve(__dirname, "../.env") });

async function testPresignedUrl() {
  const bucket = process.env.S3_UPLOADS_BUCKET;
  const endpoint = process.env.S3_UPLOADS_ENDPOINT;
  const region = process.env.S3_UPLOADS_REGION || "auto";
  const accessKeyId = process.env.S3_ACCESS_KEY;
  const secretAccessKey = process.env.S3_SECRET_KEY;

  console.log("\n=== Testing Presigned URL Generation ===\n");
  console.log("Configuration:");
  console.log(`  Bucket: ${bucket}`);
  console.log(`  Endpoint: ${endpoint}`);
  console.log(`  Region: ${region}`);
  console.log(`  Access Key: ${accessKeyId?.substring(0, 10)}...`);
  console.log("");

  if (!bucket || !endpoint || !accessKeyId || !secretAccessKey) {
    console.error("❌ Missing required environment variables");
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
    // Test file
    const testKey = "test-file-" + Date.now() + ".txt";
    const testContentType = "text/plain";
    const testSize = 100;

    console.log("Generating presigned URL for test file...");
    console.log(`  Key: ${testKey}`);
    console.log(`  Content-Type: ${testContentType}`);
    console.log(`  Size: ${testSize} bytes`);
    console.log("");

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: testKey,
      ContentType: testContentType,
      ContentLength: testSize,
    });

    const presignedUrl = await getSignedUrl(s3Client, command, {
      expiresIn: 360,
      unhoistableHeaders: new Set([
        "x-amz-checksum-crc32",
        "x-amz-sdk-checksum-algorithm",
      ]),
    });

    console.log("✅ Presigned URL generated successfully!");
    console.log("");
    console.log("Generated URL:");
    console.log(presignedUrl);
    console.log("");
    
    // Parse URL to check components
    const url = new URL(presignedUrl);
    console.log("URL Components:");
    console.log(`  Protocol: ${url.protocol}`);
    console.log(`  Host: ${url.host}`);
    console.log(`  Pathname: ${url.pathname}`);
    console.log(`  Has signature: ${url.searchParams.has('X-Amz-Signature') ? 'Yes' : 'No'}`);
    console.log(`  Expires in: ${url.searchParams.get('X-Amz-Expires')} seconds`);
    console.log("");

    // Test if we can make a HEAD request to the bucket
    console.log("Testing bucket accessibility...");
    const { HeadBucketCommand } = await import("@aws-sdk/client-s3");
    const headCommand = new HeadBucketCommand({ Bucket: bucket });
    await s3Client.send(headCommand);
    console.log("✅ Bucket is accessible!");
    console.log("");

    console.log("=== Test Complete ===");
    console.log("");
    console.log("Next steps:");
    console.log("1. Try uploading a file using this presigned URL");
    console.log("2. Check browser console for CORS errors");
    console.log("3. Verify the URL format matches expected pattern");
    console.log("");
    console.log("Expected URL format:");
    console.log(`https://${bucket}.fly.storage.tigris.dev/${testKey}?X-Amz-...`);
    console.log("");

  } catch (error: any) {
    console.error("❌ Error:", error.message);
    console.error("");
    console.error("Full error:", error);
    process.exit(1);
  }
}

testPresignedUrl();
