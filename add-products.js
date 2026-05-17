const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: 'principalresearcher138@gmail.com' },
    });

    if (!user) {
      console.error('❌ User not found with email: principalresearcher138@gmail.com');
      return;
    }

    console.log(`✅ Found user: ${user.name} (${user.email})`);
    console.log(`   Role: ${user.role}`);

    // Category IDs from database
    const electronicsId = 'cat_1765306022681_slay1kjic';
    const kitchenwareId = 'cat_1765306091047_qp5h6aeth';
    const mitumbaId = 'cat_1765305776894_dqyr6tnvy';

    // 20 sample products
    const products = [
      {
        id: 'prod-001',
        name: 'Wireless Bluetooth Headphones',
        slug: 'wireless-bluetooth-headphones',
        description: 'Premium noise-cancelling wireless headphones with 30-hour battery life.',
        price: 8999,
        moq: 10,
        categoryId: electronicsId,
        weight: 0.25,
        volume: 0.001,
        isFragile: false,
      },
      {
        id: 'prod-002',
        name: 'Smart Watch Pro',
        slug: 'smart-watch-pro',
        description: 'Advanced fitness tracking with heart rate monitoring and notifications.',
        price: 15999,
        moq: 5,
        categoryId: electronicsId,
        weight: 0.05,
        volume: 0.0001,
        isFragile: false,
      },
      {
        id: 'prod-003',
        name: 'Classic Denim Jacket',
        slug: 'classic-denim-jacket',
        description: 'Timeless denim jacket with modern fit. Premium quality fabric.',
        price: 4500,
        moq: 20,
        categoryId: mitumbaId,
        weight: 0.8,
        volume: 0.002,
        isFragile: false,
      },
      {
        id: 'prod-004',
        name: 'Running Shoes Elite',
        slug: 'running-shoes-elite',
        description: 'Professional running shoes with advanced cushioning technology.',
        price: 7200,
        moq: 12,
        categoryId: mitumbaId,
        weight: 0.35,
        volume: 0.0015,
        isFragile: false,
      },
      {
        id: 'prod-005',
        name: 'Minimalist Backpack',
        slug: 'minimalist-backpack',
        description: 'Sleek backpack with laptop compartment and water-resistant material.',
        price: 3800,
        moq: 15,
        categoryId: mitumbaId,
        weight: 0.6,
        volume: 0.025,
        isFragile: false,
      },
      {
        id: 'prod-006',
        name: 'Ceramic Coffee Mug Set',
        slug: 'ceramic-coffee-mug-set',
        description: 'Set of 4 handcrafted ceramic mugs. Microwave and dishwasher safe.',
        price: 2100,
        moq: 25,
        categoryId: kitchenwareId,
        weight: 1.2,
        volume: 0.003,
        isFragile: true,
      },
      {
        id: 'prod-007',
        name: 'Yoga Mat Premium',
        slug: 'yoga-mat-premium',
        description: 'Extra thick yoga mat with non-slip surface and carrying strap.',
        price: 2800,
        moq: 30,
        categoryId: mitumbaId,
        weight: 1.5,
        volume: 0.01,
        isFragile: false,
      },
      {
        id: 'prod-008',
        name: 'LED Desk Lamp',
        slug: 'led-desk-lamp',
        description: 'Adjustable LED lamp with touch controls and USB charging port.',
        price: 3200,
        moq: 18,
        categoryId: electronicsId,
        weight: 0.5,
        volume: 0.002,
        isFragile: true,
      },
      {
        id: 'prod-009',
        name: 'Portable Bluetooth Speaker',
        slug: 'portable-bluetooth-speaker',
        description: '360-degree sound with deep bass and 12-hour battery life.',
        price: 5500,
        moq: 8,
        categoryId: electronicsId,
        weight: 0.4,
        volume: 0.0008,
        isFragile: false,
      },
      {
        id: 'prod-010',
        name: 'Bestseller Novel Collection',
        slug: 'bestseller-novel-collection',
        description: 'Collection of 3 award-winning novels with beautiful cover designs.',
        price: 1800,
        moq: 50,
        categoryId: mitumbaId,
        weight: 0.9,
        volume: 0.0015,
        isFragile: false,
      },
      {
        id: 'prod-011',
        name: 'Stainless Steel Water Bottle',
        slug: 'stainless-steel-water-bottle',
        description: 'Insulated bottle keeps drinks cold 24hrs or hot 12hrs. Leak-proof.',
        price: 1500,
        moq: 40,
        categoryId: mitumbaId,
        weight: 0.45,
        volume: 0.0006,
        isFragile: false,
      },
      {
        id: 'prod-012',
        name: 'Wireless Gaming Mouse',
        slug: 'wireless-gaming-mouse',
        description: 'High-precision mouse with RGB lighting and 16000 DPI sensor.',
        price: 4200,
        moq: 12,
        categoryId: electronicsId,
        weight: 0.15,
        volume: 0.0003,
        isFragile: false,
      },
      {
        id: 'prod-013',
        name: 'Organic Cotton T-Shirt',
        slug: 'organic-cotton-t-shirt',
        description: 'Eco-friendly organic cotton t-shirt in multiple colors.',
        price: 1200,
        moq: 50,
        categoryId: mitumbaId,
        weight: 0.2,
        volume: 0.0008,
        isFragile: false,
      },
      {
        id: 'prod-014',
        name: 'Stainless Steel Cookware Set',
        slug: 'stainless-steel-cookware-set',
        description: '10-piece cookware set with non-stick coating. Oven safe to 500°F.',
        price: 6800,
        moq: 8,
        categoryId: kitchenwareId,
        weight: 4.5,
        volume: 0.015,
        isFragile: true,
      },
      {
        id: 'prod-015',
        name: 'Fitness Resistance Bands Set',
        slug: 'fitness-resistance-bands-set',
        description: '5 resistance bands with different levels for home workouts.',
        price: 2200,
        moq: 20,
        categoryId: mitumbaId,
        weight: 0.6,
        volume: 0.002,
        isFragile: false,
      },
      {
        id: 'prod-016',
        name: 'USB-C Fast Charging Cable',
        slug: 'usb-c-fast-charging-cable',
        description: '2-meter USB-C cable with fast charging. Durable nylon braided.',
        price: 899,
        moq: 100,
        categoryId: electronicsId,
        weight: 0.05,
        volume: 0.0001,
        isFragile: false,
      },
      {
        id: 'prod-017',
        name: 'Bamboo Cutting Board Set',
        slug: 'bamboo-cutting-board-set',
        description: '3 eco-friendly bamboo cutting boards. Naturally antimicrobial.',
        price: 1600,
        moq: 30,
        categoryId: kitchenwareId,
        weight: 1.8,
        volume: 0.004,
        isFragile: false,
      },
      {
        id: 'prod-018',
        name: 'Professional Camera Tripod',
        slug: 'professional-camera-tripod',
        description: 'Lightweight aluminum tripod with 360° rotation. Includes carrying bag.',
        price: 3500,
        moq: 10,
        categoryId: electronicsId,
        weight: 1.2,
        volume: 0.008,
        isFragile: false,
      },
      {
        id: 'prod-019',
        name: 'Leather Crossbody Bag',
        slug: 'leather-crossbody-bag',
        description: 'Genuine leather bag with adjustable strap. Vintage design.',
        price: 5800,
        moq: 12,
        categoryId: mitumbaId,
        weight: 0.7,
        volume: 0.004,
        isFragile: false,
      },
      {
        id: 'prod-020',
        name: 'Self-Help Book Bundle',
        slug: 'self-help-book-bundle',
        description: '5 bestselling self-help books for personal growth and motivation.',
        price: 2500,
        moq: 25,
        categoryId: mitumbaId,
        weight: 2.0,
        volume: 0.003,
        isFragile: false,
      },
    ];

    // Create products
    let created = 0;
    for (const product of products) {
      try {
        await prisma.product.upsert({
          where: { id: product.id },
          update: {},
          create: {
            ...product,
            sellerId: user.id,
          },
        });
        created++;
      } catch (error) {
        console.error(`Failed to create product ${product.id}:`, error.message);
      }
    }

    console.log(`\n✅ Successfully created ${created}/${products.length} products`);
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
