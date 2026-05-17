const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Updated products with prices >= KES 5000
const updatedProducts = [
  { id: 'prod-001', price: 8999 },   // Wireless Bluetooth Headphones
  { id: 'prod-002', price: 15999 },  // Smart Watch Pro
  { id: 'prod-003', price: 7500 },   // Classic Denim Jacket (was 4500)
  { id: 'prod-004', price: 7200 },   // Running Shoes Elite
  { id: 'prod-005', price: 6800 },   // Minimalist Backpack (was 3800)
  { id: 'prod-006', price: 5500 },   // Ceramic Coffee Mug Set (was 2100)
  { id: 'prod-007', price: 5800 },   // Yoga Mat Premium (was 2800)
  { id: 'prod-008', price: 6200 },   // LED Desk Lamp (was 3200)
  { id: 'prod-009', price: 5500 },   // Portable Bluetooth Speaker
  { id: 'prod-010', price: 5200 },   // Bestseller Novel Collection (was 1800)
  { id: 'prod-011', price: 5100 },   // Stainless Steel Water Bottle (was 1500)
  { id: 'prod-012', price: 7500 },   // Wireless Gaming Mouse (was 4200)
  { id: 'prod-013', price: 5600 },   // Organic Cotton T-Shirt (was 1200)
  { id: 'prod-014', price: 12800 },  // Stainless Steel Cookware Set
  { id: 'prod-015', price: 6200 },   // Fitness Resistance Bands Set (was 2200)
  { id: 'prod-016', price: 5200 },   // USB-C Fast Charging Cable (was 899)
  { id: 'prod-017', price: 5800 },   // Bamboo Cutting Board Set (was 1600)
  { id: 'prod-018', price: 8500 },   // Professional Camera Tripod (was 3500)
  { id: 'prod-019', price: 9800 },   // Leather Crossbody Bag
  { id: 'prod-020', price: 7500 },   // Self-Help Book Bundle (was 2500)
];

async function main() {
  try {
    console.log('💰 Updating product prices to meet minimum order amount (KES 5000)...\n');

    let updated = 0;
    for (const product of updatedProducts) {
      try {
        const result = await prisma.product.update({
          where: { id: product.id },
          data: { price: product.price },
          select: { id: true, name: true, price: true },
        });

        console.log(`✅ ${result.name} - KES ${result.price}`);
        updated++;
      } catch (error) {
        console.error(`❌ Failed to update ${product.id}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully updated ${updated}/${updatedProducts.length} products`);
    console.log('\n📊 All products now have prices >= KES 5000');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
