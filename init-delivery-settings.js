const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('📦 Initializing delivery settings...\n');

    // Check if delivery settings exist
    const existing = await prisma.deliverySettings.findFirst();
    
    if (existing) {
      console.log('✅ Delivery settings already exist:');
      console.log(JSON.stringify(existing, null, 2));
      return;
    }

    // Create default delivery settings
    const deliverySettings = await prisma.deliverySettings.create({
      data: {
        id: 'delivery',
        // Weight-based pricing
        weightBaseWeight: 1.0,        // Base weight in kg
        weightBaseFee: 100,           // Base fee for up to 1kg
        weightAdditionalKgCost: 50,   // Cost per additional kg
        weightFragileMultiplier: 1.5, // 50% more for fragile items
        
        // Volume-based pricing
        volumeBaseVolume: 0.1,        // Base volume in m³
        volumeBaseFee: 120,           // Base fee for up to 0.1m³
        volumeAdditionalM3Cost: 200,  // Cost per additional m³
        volumeFragileMultiplier: 1.5, // 50% more for fragile items
        
        // Distance-based pricing
        distanceBaseDistance: 5.0,    // Base distance in km
        distanceBaseFee: 150,         // Base fee for up to 5km
        distanceAdditionalKmCost: 30, // Cost per additional km
        distanceFragileMultiplier: 1.3, // 30% more for fragile items
      },
    });

    console.log('✅ Delivery settings created successfully:');
    console.log(JSON.stringify(deliverySettings, null, 2));
    console.log('\n📊 Pricing Summary:');
    console.log('Weight-based: KES 100 base + KES 50 per additional kg');
    console.log('Volume-based: KES 120 base + KES 200 per additional m³');
    console.log('Distance-based: KES 150 base + KES 30 per additional km');
    console.log('Fragile multiplier: 1.5x for weight, 1.5x for volume, 1.3x for distance');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
