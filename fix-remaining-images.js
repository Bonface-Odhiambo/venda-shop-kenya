const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// New working image URLs for prod-017 and prod-018
const fixedImages = {
  'prod-017': 'https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=800&q=80', // Cutting Board
  'prod-018': 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=800&q=80', // Camera Tripod
};

async function main() {
  try {
    console.log('🖼️  Fixing remaining product images...\n');

    for (const [productId, imageUrl] of Object.entries(fixedImages)) {
      try {
        // Delete existing image
        await prisma.file.deleteMany({
          where: { productId },
        });

        // Create new image with working URL
        await prisma.file.create({
          data: {
            id: `file-${productId}-v2`,
            url: imageUrl,
            name: `${productId}-image.jpg`,
            title: `Product image for ${productId}`,
            sizeBytes: 245000,
            productId,
          },
        });

        console.log(`✅ Fixed ${productId} with new image URL`);
      } catch (error) {
        console.error(`❌ Failed to fix ${productId}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully fixed remaining product images`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
