import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Finding coffee machine products without images...\n');

  const coffeeProducts = await prisma.product.findMany({
    where: {
      name: { contains: 'Coffee Machine' },
    },
    include: { 
      images: true, 
      seller: { select: { id: true, name: true } } 
    },
  });

  for (const product of coffeeProducts) {
    console.log(`\nProduct: ${product.name}`);
    console.log(`Seller: ${product.seller.name}`);
    console.log(`Images: ${product.images.length}`);
    
    if (product.images.length === 0) {
      console.log('⚠️ No image found! Adding image...');
      
      const coffeeImageUrl = 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800';
      
      await prisma.file.create({
        data: {
          url: coffeeImageUrl,
          name: `${product.slug}-image.jpg`,
          title: product.name,
          sizeBytes: 0,
          fileType: 'PRODUCT_IMAGE',
          productId: product.id,
          uploadedById: product.seller.id,
        },
      });
      
      console.log(`✓ Added image: ${coffeeImageUrl}`);
    } else {
      console.log(`✓ Image exists: ${product.images[0].url}`);
    }
  }

  console.log('\n✅ All coffee machine products now have images!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
