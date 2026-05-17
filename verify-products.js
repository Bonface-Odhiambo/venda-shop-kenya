const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany();
  console.log(`Total products in database: ${products.length}`);
  
  if (products.length > 0) {
    console.log('\nFirst 5 products:');
    products.slice(0, 5).forEach((p) => {
      console.log(`- ${p.name} (${p.id}) - KES ${p.price}`);
    });
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
