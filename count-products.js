const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    const count = await prisma.product.count();
    const products = await prisma.product.findMany({
      select: { id: true, name: true, price: true }
    });
    
    console.log(`✅ Total products in database: ${count}`);
    console.log('\nAll products:');
    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name} (${p.id}) - KES ${p.price}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
