const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany();
    console.log(`Total users: ${users.length}`);
    
    const categories = await prisma.productCategory.findMany();
    console.log(`Total categories: ${categories.length}`);
    
    const products = await prisma.product.findMany();
    console.log(`Total products: ${products.length}`);
    
    if (categories.length > 0) {
      console.log('\nCategories:');
      categories.forEach(c => console.log(`- ${c.name}`));
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
