const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Unique image URLs for each product from Unsplash
const productImages = {
  'prod-001': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', // Headphones
  'prod-002': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', // Smart Watch
  'prod-003': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', // Denim Jacket
  'prod-004': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', // Running Shoes
  'prod-005': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', // Backpack
  'prod-006': 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80', // Coffee Mugs
  'prod-007': 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80', // Yoga Mat
  'prod-008': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80', // Desk Lamp
  'prod-009': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80', // Bluetooth Speaker
  'prod-010': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80', // Books
  'prod-011': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80', // Water Bottle
  'prod-012': 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80', // Gaming Mouse
  'prod-013': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', // T-Shirt
  'prod-014': 'https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=800&q=80', // Cookware Set
  'prod-015': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80', // Resistance Bands
  'prod-016': 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&q=80', // USB Cable
  'prod-017': 'https://images.unsplash.com/photo-1578500494198-246f612d03b3?w=800&q=80', // Cutting Board
  'prod-018': 'https://images.unsplash.com/photo-1606986628025-35d57e735ae0?w=800&q=80', // Camera Tripod
  'prod-019': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80', // Crossbody Bag
  'prod-020': 'https://images.unsplash.com/photo-1507842217343-583f7270bfba?w=800&q=80', // Books Bundle
};

async function main() {
  try {
    console.log('🖼️  Adding unique images to products...\n');

    let updated = 0;
    for (const [productId, imageUrl] of Object.entries(productImages)) {
      try {
        // First, delete any existing images for this product
        await prisma.file.deleteMany({
          where: { productId },
        });

        // Create new image file
        await prisma.file.create({
          data: {
            id: `file-${productId}`,
            url: imageUrl,
            name: `${productId}-image.jpg`,
            title: `Product image for ${productId}`,
            sizeBytes: 245000,
            productId,
          },
        });

        updated++;
        console.log(`✅ Updated ${productId}`);
      } catch (error) {
        console.error(`❌ Failed to update ${productId}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully updated ${updated}/${Object.keys(productImages).length} products with unique images`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
