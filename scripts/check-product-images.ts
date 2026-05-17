import { prisma } from "../lib/prisma";

async function checkProductImages() {
  try {
    const products = await prisma.product.findMany({
      include: {
        images: true,
      },
      take: 10, // Check first 10 products
    });

    console.log("\n📦 Checking product images...\n");
    console.log("═══════════════════════════════════════════════════════════");

    for (const product of products) {
      console.log(`\nProduct: ${product.name}`);
      console.log(`  ID: ${product.id}`);
      console.log(`  Images: ${product.images.length}`);
      
      if (product.images.length === 0) {
        console.log(`  ⚠️  NO IMAGES`);
      } else {
        product.images.forEach((img, idx) => {
          console.log(`  Image ${idx + 1}:`);
          console.log(`    URL: ${img.url}`);
          console.log(`    Name: ${img.name}`);
        });
      }
    }

    console.log("\n═══════════════════════════════════════════════════════════\n");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkProductImages();
