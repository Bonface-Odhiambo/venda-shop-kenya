import { prisma } from "../lib/prisma";

async function listProductsWithoutImages() {
  try {
    const products = await prisma.product.findMany({
      include: {
        images: true,
        seller: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    console.log(`\n📦 Total products: ${products.length}\n`);

    const withoutImages = products.filter(p => p.images.length === 0);
    const withImages = products.filter(p => p.images.length > 0);

    console.log(`✅ Products with images: ${withImages.length}`);
    console.log(`⚠️  Products without images: ${withoutImages.length}\n`);

    if (withoutImages.length > 0) {
      console.log("Products without images:");
      console.log("═══════════════════════════════════════════════════════════");
      withoutImages.forEach(p => {
        console.log(`- ${p.name} (${p.id})`);
        console.log(`  Seller: ${p.seller.name} (${p.seller.email})`);
        console.log("");
      });
    }

    if (withImages.length > 0) {
      console.log("\nProducts with images:");
      console.log("═══════════════════════════════════════════════════════════");
      withImages.forEach(p => {
        console.log(`✓ ${p.name} - ${p.images.length} image(s)`);
      });
    }

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

listProductsWithoutImages();
