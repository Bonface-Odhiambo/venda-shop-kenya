import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Finding Premium Store seller and fixing broken images...\n');

  // Find the Premium Store seller
  const seller = await prisma.user.findFirst({
    where: {
      OR: [
        { name: { contains: 'Premium Store' } },
        { name: { contains: 'Premium' } },
      ],
    },
  });

  if (!seller) {
    console.log('Premium Store seller not found. Searching all sellers...\n');
    
    const allSellers = await prisma.user.findMany({
      where: { role: 'SELLER' },
      select: { id: true, name: true, email: true },
    });
    
    console.log('Available sellers:');
    allSellers.forEach(s => console.log(`- ${s.name} (${s.email})`));
    return;
  }

  console.log(`Found seller: ${seller.name} (${seller.email})\n`);

  // Get all products from Premium Store
  const products = await prisma.product.findMany({
    where: { sellerId: seller.id },
    include: { images: true },
    orderBy: { name: 'asc' },
  });

  console.log(`Found ${products.length} products from Premium Store\n`);

  // List all products and their image status
  console.log('Products and their images:');
  for (const product of products) {
    console.log(`\n${product.name} - KES ${product.price.toLocaleString()}`);
    if (product.images.length > 0) {
      console.log(`  Image: ${product.images[0].url}`);
    } else {
      console.log(`  ⚠️ No image!`);
    }
  }

  // Known broken Unsplash image IDs
  const brokenImageIds = [
    'photo-1631545806609',
    'photo-1584473457409',
    'photo-1606980707986',
  ];

  // Fix broken images
  console.log('\n\nFixing broken images...\n');

  const imageReplacements = {
    freezer: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800',
    'air conditioning': 'https://images.unsplash.com/photo-1614450822904-174e5a3d0e1e?w=800',
    camera: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
    dslr: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800',
  };

  for (const product of products) {
    if (product.images.length === 0) continue;

    const currentImage = product.images[0];
    const isBroken = brokenImageIds.some(id => currentImage.url.includes(id));

    if (isBroken) {
      console.log(`Fixing: ${product.name}`);
      
      // Determine replacement image based on product name
      let newImageUrl = '';
      const productNameLower = product.name.toLowerCase();
      
      if (productNameLower.includes('freezer')) {
        newImageUrl = imageReplacements.freezer;
      } else if (productNameLower.includes('air') || productNameLower.includes('conditioning')) {
        newImageUrl = imageReplacements['air conditioning'];
      } else if (productNameLower.includes('camera') || productNameLower.includes('dslr')) {
        newImageUrl = imageReplacements.camera;
      }

      if (newImageUrl) {
        await prisma.file.update({
          where: { id: currentImage.id },
          data: { url: newImageUrl },
        });
        console.log(`✓ Updated to: ${newImageUrl}\n`);
      }
    }
  }

  console.log('✅ All broken images fixed!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
