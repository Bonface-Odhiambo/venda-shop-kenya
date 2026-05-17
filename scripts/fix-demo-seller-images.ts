import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Finding Demo Seller and fixing broken images...\n');

  // Find the Demo Seller
  const seller = await prisma.user.findUnique({
    where: { email: 'seller@demo.com' },
  });

  if (!seller) {
    throw new Error('Demo Seller not found');
  }

  console.log(`Found seller: ${seller.name} (${seller.email})\n`);

  // Get all products from Demo Seller
  const products = await prisma.product.findMany({
    where: { sellerId: seller.id },
    include: { images: true },
    orderBy: { name: 'asc' },
  });

  console.log(`Found ${products.length} products from Demo Seller\n`);

  // Known broken Unsplash image IDs
  const brokenImageIds = [
    'photo-1631545806609',
    'photo-1584473457409',
    'photo-1606980707986',
  ];

  // Fix broken images
  console.log('Checking and fixing broken images...\n');

  const imageReplacements = {
    freezer: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800',
    'air conditioning': 'https://images.unsplash.com/photo-1614450822904-174e5a3d0e1e?w=800',
    camera: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
  };

  let fixedCount = 0;

  for (const product of products) {
    if (product.images.length === 0) {
      console.log(`⚠️ ${product.name} - No image`);
      continue;
    }

    const currentImage = product.images[0];
    const isBroken = brokenImageIds.some(id => currentImage.url.includes(id));

    if (isBroken) {
      console.log(`\nFixing: ${product.name}`);
      console.log(`  Old URL: ${currentImage.url}`);
      
      // Determine replacement image based on product name
      let newImageUrl = '';
      const productNameLower = product.name.toLowerCase();
      
      if (productNameLower.includes('freezer')) {
        newImageUrl = imageReplacements.freezer;
        console.log(`  Type: Freezer`);
      } else if (productNameLower.includes('air') || productNameLower.includes('conditioning')) {
        newImageUrl = imageReplacements['air conditioning'];
        console.log(`  Type: Air Conditioning`);
      } else if (productNameLower.includes('camera') || productNameLower.includes('dslr')) {
        newImageUrl = imageReplacements.camera;
        console.log(`  Type: Camera`);
      }

      if (newImageUrl) {
        await prisma.file.update({
          where: { id: currentImage.id },
          data: { url: newImageUrl },
        });
        console.log(`  ✓ New URL: ${newImageUrl}`);
        fixedCount++;
      }
    }
  }

  console.log(`\n✅ Fixed ${fixedCount} broken images!`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
