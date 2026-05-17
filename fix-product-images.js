const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Fixed unique image URLs for the problematic products
const fixedImages = {
  'prod-014': 'https://images.unsplash.com/photo-1584568694244-14fbbc50d737?w=800&q=80', // Stainless Steel Cookware
  'prod-017': 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&q=80', // Bamboo Cutting Board
  'prod-018': 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=800&q=80', // Professional Camera Tripod
};

async function main() {
  try {
    console.log('🖼️  Fixing images for problematic products...\n');

    for (const [productId, imageUrl] of Object.entries(fixedImages)) {
      try {
        // Delete existing image
        await prisma.file.deleteMany({
          where: { productId },
        });

        // Create new image with unique URL
        await prisma.file.create({
          data: {
            id: `file-${productId}-fixed`,
            url: imageUrl,
            name: `${productId}-image.jpg`,
            title: `Product image for ${productId}`,
            sizeBytes: 245000,
            productId,
          },
        });

        console.log(`✅ Fixed ${productId}`);
      } catch (error) {
        console.error(`❌ Failed to fix ${productId}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully fixed 3 product images`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
