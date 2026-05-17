const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🗑️  Starting product deletion...');

    // Products to delete
    const productsToDelete = [
      'Running Shoes Elite',
      '4K Video Production Camera', 
      'Commercial Dishwasher'
    ];

    let deletedCount = 0;

    for (const productName of productsToDelete) {
      try {
        // Find the product by name
        const product = await prisma.product.findFirst({
          where: {
            name: productName
          }
        });

        if (product) {
          // Delete the product
          await prisma.product.delete({
            where: {
              id: product.id
            }
          });
          
          console.log(`✅ Deleted product: ${productName} (ID: ${product.id})`);
          deletedCount++;
        } else {
          console.log(`⚠️  Product not found: ${productName}`);
        }
      } catch (error) {
        console.error(`❌ Error deleting ${productName}:`, error.message);
      }
    }

    console.log(`\n📊 Summary: Deleted ${deletedCount}/${productsToDelete.length} products`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
