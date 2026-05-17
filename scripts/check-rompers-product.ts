import { prisma } from "../lib/prisma";

async function checkRompersProduct() {
  try {
    const product = await prisma.product.findFirst({
      where: {
        name: {
          contains: "Rompers",
          mode: "insensitive",
        },
      },
      include: {
        images: true,
        seller: true,
        category: true,
      },
    });

    if (!product) {
      console.log("❌ Rompers product not found");
      return;
    }

    console.log("\n📦 Product Details:");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("Name:", product.name);
    console.log("ID:", product.id);
    console.log("Slug:", product.slug);
    console.log("Price:", product.price);
    console.log("Category:", product.category?.name);
    console.log("Seller:", product.seller.name);
    console.log("\n🖼️  Images:", product.images.length);
    console.log("═══════════════════════════════════════════════════════════");
    
    product.images.forEach((img, index) => {
      console.log(`\nImage ${index + 1}:`);
      console.log("  URL:", img.url);
      console.log("  Name:", img.name);
      console.log("  Size:", img.sizeBytes, "bytes");
      console.log("  Type:", img.fileType);
    });
    console.log("\n");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkRompersProduct();
