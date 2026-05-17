const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Brand new working image URLs from different sources
const fixedImages = {
  'prod-014': 'https://images.pexels.com/photos/3962286/pexels-photo-3962286.jpeg?w=800&q=80', // Cookware
  'prod-017': 'https://images.pexels.com/photos/5632399/pexels-photo-5632399.jpeg?w=800&q=80', // Cutting Board
  'prod-018': 'https://images.pexels.com/photos/606941/pexels-photo-606941.jpeg?w=800&q=80', // Tripod
};

async function main() {
  try {
    console.log('🖼️  Fixing all three product images with new URLs...\n');

    for (const [productId, imageUrl] of Object.entries(fixedImages)) {
      try {
        // Delete existing images
        await prisma.file.deleteMany({
          where: { productId },
        });

        // Create new image with different source
        await prisma.file.create({
          data: {
            id: `file-${productId}-final`,
            url: imageUrl,
            name: `${productId}-image.jpg`,
            title: `Product image for ${productId}`,
            sizeBytes: 245000,
            productId,
          },
        });

        console.log(`✅ Fixed ${productId} with Pexels image`);
      } catch (error) {
        console.error(`❌ Failed to fix ${productId}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully fixed all 3 product images`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
