import { prisma } from "../lib/prisma";

async function fixMalformedImageUrls() {
  try {
    console.log("🔧 Fixing malformed image URLs...\n");

    // Find all files with malformed URLs
    const files = await prisma.file.findMany({
      where: {
        fileType: "PRODUCT_IMAGE",
      },
      include: {
        product: {
          select: {
            name: true,
          },
        },
      },
    });

    console.log(`📦 Found ${files.length} product images\n`);

    let fixedCount = 0;
    let alreadyCorrectCount = 0;

    for (const file of files) {
      const url = file.url;

      // Check if URL has the duplicate protocol issue
      // Pattern: https://bucket.https://fly.storage.tigris.dev/...
      const duplicateProtocolRegex = /^https?:\/\/[^/]+\.https?:\/\//;
      
      if (duplicateProtocolRegex.test(url)) {
        // Extract the correct URL after the duplicate protocol
        const match = url.match(/\.https?:\/\/(.+)$/);
        
        if (match) {
          const fixedUrl = `https://${match[1]}`;
          
          await prisma.file.update({
            where: { id: file.id },
            data: { url: fixedUrl },
          });

          console.log(`✅ Fixed: ${file.product?.name || 'Unknown product'}`);
          console.log(`   Old: ${url}`);
          console.log(`   New: ${fixedUrl}\n`);
          
          fixedCount++;
        } else {
          console.log(`⚠️  Could not parse URL for: ${file.product?.name || 'Unknown product'}`);
          console.log(`   URL: ${url}\n`);
        }
      } else {
        alreadyCorrectCount++;
      }
    }

    console.log("\n═══════════════════════════════════════════════════════════");
    console.log(`✅ Fixed: ${fixedCount} URLs`);
    console.log(`✓ Already correct: ${alreadyCorrectCount} URLs`);
    console.log(`📦 Total processed: ${files.length} images`);
    console.log("═══════════════════════════════════════════════════════════\n");

  } catch (error) {
    console.error("❌ Error fixing URLs:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixMalformedImageUrls();
