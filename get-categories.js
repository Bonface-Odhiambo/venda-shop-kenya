const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    const categories = await prisma.productCategory.findMany();
    console.log('Available categories:');
    categories.forEach(c => {
      console.log(`  id: '${c.id}', name: '${c.name}'`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
