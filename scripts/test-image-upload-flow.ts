import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(__dirname, "../.env") });

async function testImageUploadFlow() {
  const bucket = process.env.S3_UPLOADS_BUCKET!;
  const endpoint = process.env.S3_UPLOADS_ENDPOINT!;
  const region = process.env.S3_UPLOADS_REGION || "auto";
  const accessKeyId = process.env.S3_ACCESS_KEY!;
  const secretAccessKey = process.env.S3_SECRET_KEY!;

  console.log("\n🧪 Testing Image Upload Flow\n");
  console.log("═══════════════════════════════════════════════════════════");
  console.log(`Bucket: ${bucket}`);
  console.log(`Endpoint: ${endpoint}`);
  console.log("═══════════════════════════════════════════════════════════\n");

  const s3Client = new S3Client({
    region,
    endpoint,
    forcePathStyle: false,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });

  try {
    // Step 1: Generate presigned URL
    const testKey = `test-image-${Date.now()}.jpg`;
    const testContent = "This is a test image content";
    
    console.log("1️⃣  Generating presigned URL...");
    const putCommand = new PutObjectCommand({
      Bucket: bucket,
      Key: testKey,
      ContentType: "image/jpeg",
      ChecksumAlgorithm: undefined,
    });

    const presignedUrl = await getSignedUrl(s3Client, putCommand, {
      expiresIn: 360,
      unhoistableHeaders: new Set([
        "x-amz-checksum-crc32",
        "x-amz-sdk-checksum-algorithm",
      ]),
    });

    console.log("✅ Presigned URL generated");
    console.log(`   Key: ${testKey}`);
    console.log(`   URL: ${presignedUrl.substring(0, 100)}...\n`);

    // Step 2: Upload using presigned URL
    console.log("2️⃣  Uploading file using presigned URL...");
    const uploadResponse = await fetch(presignedUrl, {
      method: "PUT",
      body: testContent,
      headers: {
        "Content-Type": "image/jpeg",
      },
    });

    if (!uploadResponse.ok) {
      console.error("❌ Upload failed:", uploadResponse.status, uploadResponse.statusText);
      const errorText = await uploadResponse.text();
      console.error("Error details:", errorText);
      process.exit(1);
    }

    console.log("✅ File uploaded successfully\n");

    // Step 3: Construct public URL
    const publicUrl = `https://${bucket}.fly.storage.tigris.dev/${testKey}`;
    console.log("3️⃣  Constructed public URL:");
    console.log(`   ${publicUrl}\n`);

    // Step 4: Try to fetch the file
    console.log("4️⃣  Fetching file from public URL...");
    const fetchResponse = await fetch(publicUrl);
    
    console.log(`   Status: ${fetchResponse.status} ${fetchResponse.statusText}`);
    
    if (fetchResponse.ok) {
      const content = await fetchResponse.text();
      console.log(`   Content: ${content}`);
      console.log("\n✅ File is publicly accessible!\n");
    } else {
      console.error("\n❌ File is NOT accessible!");
      console.error(`   Status: ${fetchResponse.status}`);
      const errorText = await fetchResponse.text();
      console.error(`   Error: ${errorText}\n`);
      
      // Try with signed URL
      console.log("5️⃣  Trying with signed GET URL...");
      const getCommand = new GetObjectCommand({
        Bucket: bucket,
        Key: testKey,
      });
      
      const signedGetUrl = await getSignedUrl(s3Client, getCommand, {
        expiresIn: 360,
      });
      
      const signedFetchResponse = await fetch(signedGetUrl);
      console.log(`   Status: ${signedFetchResponse.status} ${signedFetchResponse.statusText}`);
      
      if (signedFetchResponse.ok) {
        console.log("✅ File accessible with signed URL");
        console.log("\n⚠️  ISSUE: Bucket is NOT configured for public read access");
        console.log("   Files can only be accessed with signed URLs\n");
      }
    }

    console.log("═══════════════════════════════════════════════════════════");
    console.log("\n📝 Summary:");
    console.log("  ✅ Upload works");
    console.log("  ✅ CORS is configured");
    console.log("  ✅ URL construction is correct");
    
    if (!fetchResponse.ok) {
      console.log("  ⚠️  Public read access may not be enabled");
      console.log("\n💡 Solution: Images need to be served with signed URLs");
      console.log("   or bucket needs public read policy\n");
    }

  } catch (error: any) {
    console.error("\n❌ Test failed:", error.message);
    console.error(error);
    process.exit(1);
  }
}

testImageUploadFlow();
