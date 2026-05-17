import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Finding and fixing broken product images...');

  // Find the seller
  const seller = await prisma.user.findUnique({
    where: { email: 'principalresearcher138@gmail.com' },
  });

  if (!seller) {
    throw new Error('Seller not found');
  }

  console.log(`Found seller: ${seller.name}\n`);

  // Get all products from this seller
  const allProducts = await prisma.product.findMany({
    where: { sellerId: seller.id },
    include: { images: true },
    orderBy: { name: 'asc' },
  });

  console.log(`Found ${allProducts.length} products from this seller\n`);

  // Look for products with broken or missing images
  const productsNeedingFix = allProducts.filter(p => 
    p.name.includes('Freezer') || 
    p.name.includes('Air') || 
    p.name.includes('Camera') ||
    p.name.includes('DSLR')
  );

  console.log('Products that might need image fixes:');
  productsNeedingFix.forEach(p => {
    console.log(`- ${p.name}`);
    if (p.images.length > 0) {
      console.log(`  Current image: ${p.images[0].url}`);
    } else {
      console.log(`  No images!`);
    }
  });

  // Fix images with verified working URLs
  const imageUpdates = [
    {
      keywords: ['Freezer', 'freezer'],
      newImageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800',
      description: 'Commercial freezer',
    },
    {
      keywords: ['Air Conditioning', 'Air conditioning', 'AC Unit'],
      newImageUrl: 'https://images.unsplash.com/photo-1614450822904-174e5a3d0e1e?w=800',
      description: 'AC unit',
    },
    {
      keywords: ['Camera', 'DSLR', 'camera'],
      newImageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
      description: 'Professional camera',
    },
  ];

  console.log('\n\nApplying fixes...\n');

  for (const product of productsNeedingFix) {
    for (const update of imageUpdates) {
      const matches = update.keywords.some(keyword => product.name.includes(keyword));
      
      if (matches) {
        console.log(`Fixing: ${product.name}`);
        
        if (product.images.length > 0) {
          // Update existing image
          await prisma.file.update({
            where: { id: product.images[0].id },
            data: { url: update.newImageUrl },
          });
          console.log(`✓ Updated image to: ${update.description}`);
        } else {
          // Create new image
          await prisma.file.create({
            data: {
              url: update.newImageUrl,
              name: `${product.slug}-image.jpg`,
              title: product.name,
              sizeBytes: 0,
              fileType: 'PRODUCT_IMAGE',
              productId: product.id,
              uploadedById: seller.id,
            },
          });
          console.log(`✓ Created new image: ${update.description}`);
        }
        break; // Only apply one fix per product
      }
    }
  }

  console.log('\n✅ All images fixed!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
