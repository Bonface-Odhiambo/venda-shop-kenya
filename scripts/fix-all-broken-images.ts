import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Searching for products with broken images across all sellers...\n');

  // Search for the three specific products by name
  const searchTerms = [
    'Commercial Deep Freezer',
    'Industrial Air Conditioning Unit',
    'Professional DSLR Camera Kit',
  ];

  for (const searchTerm of searchTerms) {
    console.log(`\nSearching for: "${searchTerm}"`);
    
    const products = await prisma.product.findMany({
      where: {
        name: { contains: searchTerm.split(' ')[0] }, // Search by first word
      },
      include: {
        images: true,
        seller: { select: { name: true, email: true } },
      },
    });

    console.log(`Found ${products.length} matching products:`);
    
    for (const product of products) {
      console.log(`\n  Product: ${product.name}`);
      console.log(`  Seller: ${product.seller.name} (${product.seller.email})`);
      console.log(`  Price: KES ${product.price.toLocaleString()}`);
      
      if (product.images.length > 0) {
        console.log(`  Current image: ${product.images[0].url}`);
        
        // Check if image URL returns 404
        const imageUrl = product.images[0].url;
        if (imageUrl.includes('photo-1631545806609') || 
            imageUrl.includes('photo-1584473457409') || 
            imageUrl.includes('photo-1606980707986')) {
          console.log(`  ⚠️ This image is known to be broken!`);
          
          // Determine which new image to use
          let newImageUrl = '';
          if (product.name.toLowerCase().includes('freezer')) {
            newImageUrl = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800';
          } else if (product.name.toLowerCase().includes('air') || product.name.toLowerCase().includes('conditioning')) {
            newImageUrl = 'https://images.unsplash.com/photo-1614450822904-174e5a3d0e1e?w=800';
          } else if (product.name.toLowerCase().includes('camera') || product.name.toLowerCase().includes('dslr')) {
            newImageUrl = 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800';
          }
          
          if (newImageUrl) {
            await prisma.file.update({
              where: { id: product.images[0].id },
              data: { url: newImageUrl },
            });
            console.log(`  ✓ Fixed! New image: ${newImageUrl}`);
          }
        }
      } else {
        console.log(`  ⚠️ No images found!`);
      }
    }
  }

  console.log('\n\n✅ Image fix complete!');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
