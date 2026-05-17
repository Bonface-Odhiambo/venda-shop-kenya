import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Fixing broken product images...');

  // Find the seller
  const seller = await prisma.user.findUnique({
    where: { email: 'principalresearcher138@gmail.com' },
  });

  if (!seller) {
    throw new Error('Seller not found');
  }

  console.log(`Found seller: ${seller.name}`);

  // Find the products with broken images
  const productsToFix = [
    {
      searchName: 'Commercial Deep Freezer',
      newImageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800', // Working freezer image
    },
    {
      searchName: 'Industrial Air Conditioning',
      newImageUrl: 'https://images.unsplash.com/photo-1614450822904-174e5a3d0e1e?w=800', // Working AC unit image
    },
    {
      searchName: 'Professional DSLR Camera',
      newImageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800', // Working camera image
    },
  ];

  for (const productInfo of productsToFix) {
    // Find the product
    const product = await prisma.product.findFirst({
      where: {
        name: { contains: productInfo.searchName },
        sellerId: seller.id,
      },
      include: {
        images: true,
      },
    });

    if (product) {
      console.log(`\nFound product: ${product.name}`);
      
      if (product.images.length > 0) {
        // Update the first image
        await prisma.file.update({
          where: { id: product.images[0].id },
          data: { url: productInfo.newImageUrl },
        });
        console.log(`✓ Updated image URL to: ${productInfo.newImageUrl}`);
      } else {
        // Create a new image if none exists
        await prisma.file.create({
          data: {
            url: productInfo.newImageUrl,
            name: `${product.slug}-image.jpg`,
            title: product.name,
            sizeBytes: 0,
            fileType: 'PRODUCT_IMAGE',
            productId: product.id,
            uploadedById: seller.id,
          },
        });
        console.log(`✓ Created new image with URL: ${productInfo.newImageUrl}`);
      }
    } else {
      console.log(`⚠ Product not found: ${productInfo.searchName}`);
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
