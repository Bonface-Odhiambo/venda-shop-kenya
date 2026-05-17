import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🌱 Adding wholesale products...');

    // Get the demo seller
    const seller = await prisma.user.findUnique({
      where: { email: 'seller@demo.com' },
    });

    if (!seller) {
      console.error('❌ Demo seller not found. Please run the main seed first.');
      process.exit(1);
    }

    console.log('✅ Found demo seller');

    // High-value wholesale products
    const wholesaleProducts = [
      {
        id: 'prod-021',
        name: 'Commercial Refrigerator - Double Door',
        slug: 'commercial-refrigerator-double-door',
        description: 'Industrial-grade double door refrigerator with 1200L capacity. Energy-efficient compressor, digital temperature control, and stainless steel construction. Perfect for restaurants, hotels, and wholesale businesses.',
        price: 95000,
        moq: 1,
        categoryId: 'home',
        weight: 150.0,
        volume: 2.5,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800',
      },
      {
        id: 'prod-022',
        name: 'Professional Espresso Machine',
        slug: 'professional-espresso-machine',
        description: 'Commercial-grade espresso machine with dual boiler system. 3-group head design, automatic milk frother, and built-in grinder. Ideal for cafes and restaurants.',
        price: 78000,
        moq: 1,
        categoryId: 'home',
        weight: 85.0,
        volume: 0.8,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800',
      },
      {
        id: 'prod-023',
        name: 'Industrial Washing Machine',
        slug: 'industrial-washing-machine',
        description: '25kg capacity commercial washing machine. Heavy-duty construction, multiple wash programs, and water-efficient design. Perfect for laundromats and hotels.',
        price: 89500,
        moq: 1,
        categoryId: 'home',
        weight: 120.0,
        volume: 1.8,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800',
      },
      {
        id: 'prod-024',
        name: 'High-End Gaming Laptop',
        slug: 'high-end-gaming-laptop',
        description: 'Premium gaming laptop with RTX 4080 GPU, Intel i9 processor, 32GB RAM, 2TB SSD. 17-inch 4K display with 240Hz refresh rate. Perfect for gaming and professional work.',
        price: 85000,
        moq: 2,
        categoryId: 'electronics',
        weight: 3.5,
        volume: 0.015,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800',
      },
      {
        id: 'prod-025',
        name: 'Professional DSLR Camera Kit',
        slug: 'professional-dslr-camera-kit',
        description: 'Complete professional photography kit with 45MP full-frame camera, 3 premium lenses (24-70mm, 70-200mm, 50mm f/1.4), tripod, lighting equipment, and camera bag.',
        price: 92000,
        moq: 1,
        categoryId: 'electronics',
        weight: 8.5,
        volume: 0.05,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1606980707986-7b0c3f6e6c7e?w=800',
      },
      {
        id: 'prod-026',
        name: 'Commercial Treadmill',
        slug: 'commercial-treadmill',
        description: 'Heavy-duty commercial treadmill with 5HP motor. Touch screen display, multiple workout programs, and reinforced deck. Built for gyms and fitness centers.',
        price: 72000,
        moq: 2,
        categoryId: 'sports',
        weight: 180.0,
        volume: 2.2,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=800',
      },
      {
        id: 'prod-027',
        name: 'Premium Leather Sofa Set',
        slug: 'premium-leather-sofa-set',
        description: 'Luxury 7-seater genuine Italian leather sofa set. Includes 3-seater, 2-seater, and 2 single chairs. Hardwood frame with premium cushioning.',
        price: 98000,
        moq: 1,
        categoryId: 'home',
        weight: 250.0,
        volume: 4.5,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
      },
      {
        id: 'prod-028',
        name: 'Commercial Generator 15KVA',
        slug: 'commercial-generator-15kva',
        description: 'Silent diesel generator with 15KVA capacity. Automatic transfer switch, digital control panel, and weatherproof enclosure. Perfect for businesses and events.',
        price: 87500,
        moq: 1,
        categoryId: 'electronics',
        weight: 320.0,
        volume: 1.5,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?w=800',
      },
      {
        id: 'prod-029',
        name: 'Professional Sound System Package',
        slug: 'professional-sound-system-package',
        description: 'Complete PA system with 4 speakers (2000W each), mixing console, amplifiers, microphones, and all cables. Perfect for events, churches, and venues.',
        price: 76000,
        moq: 1,
        categoryId: 'electronics',
        weight: 95.0,
        volume: 1.2,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1519508234439-4f23643125c1?w=800',
      },
      {
        id: 'prod-030',
        name: 'Office Furniture Complete Set',
        slug: 'office-furniture-complete-set',
        description: 'Complete office furniture package for 10 workstations. Includes executive desks, ergonomic chairs, filing cabinets, and conference table with chairs.',
        price: 95000,
        moq: 1,
        categoryId: 'home',
        weight: 450.0,
        volume: 8.0,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
      },
      {
        id: 'prod-031',
        name: '4K Video Production Camera',
        slug: '4k-video-production-camera',
        description: 'Professional cinema camera with 6K sensor, RAW recording, interchangeable lens mount, and professional audio inputs. Includes monitor and accessories.',
        price: 88000,
        moq: 1,
        categoryId: 'electronics',
        weight: 4.2,
        volume: 0.025,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800',
      },
      {
        id: 'prod-032',
        name: 'Commercial Deep Freezer',
        slug: 'commercial-deep-freezer',
        description: 'Large capacity chest freezer (800L) with fast freeze function. Energy-efficient, lockable lid, and temperature alarm. Perfect for wholesale food storage.',
        price: 68000,
        moq: 2,
        categoryId: 'home',
        weight: 110.0,
        volume: 1.6,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1584473457409-ae5c91d7d6e1?w=800',
      },
      {
        id: 'prod-033',
        name: 'High-Performance Workstation PC',
        slug: 'high-performance-workstation-pc',
        description: 'Professional workstation with dual Xeon processors, 128GB RAM, RTX A6000 GPU, 4TB NVMe storage. Perfect for 3D rendering, video editing, and CAD work.',
        price: 99000,
        moq: 1,
        categoryId: 'electronics',
        weight: 18.0,
        volume: 0.08,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800',
      },
      {
        id: 'prod-034',
        name: 'Commercial Dishwasher',
        slug: 'commercial-dishwasher',
        description: 'Industrial dishwasher with high-temperature sanitizing. 60 racks per hour capacity, energy-efficient, and stainless steel construction.',
        price: 71000,
        moq: 1,
        categoryId: 'home',
        weight: 95.0,
        volume: 1.1,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800',
      },
      {
        id: 'prod-035',
        name: 'Premium Mattress Collection',
        slug: 'premium-mattress-collection',
        description: 'Set of 10 luxury memory foam mattresses (King size). Hotel-grade quality with cooling gel technology and 15-year warranty. Perfect for hospitality businesses.',
        price: 85000,
        moq: 1,
        categoryId: 'home',
        weight: 280.0,
        volume: 5.5,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
      },
      {
        id: 'prod-036',
        name: 'Industrial Air Conditioning Unit',
        slug: 'industrial-air-conditioning-unit',
        description: 'Commercial HVAC system with 10-ton cooling capacity. Energy-efficient inverter technology, smart controls, and multi-zone capability.',
        price: 94000,
        moq: 1,
        categoryId: 'electronics',
        weight: 165.0,
        volume: 2.0,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1631545806609-c2c0e4e1e1f9?w=800',
      },
      {
        id: 'prod-037',
        name: 'Professional Gym Equipment Package',
        slug: 'professional-gym-equipment-package',
        description: 'Complete gym setup with weight racks, dumbbells (5-50kg), bench press, squat rack, cable machine, and rubber flooring. Perfect for starting a fitness center.',
        price: 97000,
        moq: 1,
        categoryId: 'sports',
        weight: 520.0,
        volume: 6.5,
        isFragile: false,
        imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
      },
      {
        id: 'prod-038',
        name: 'Commercial Coffee Roaster',
        slug: 'commercial-coffee-roaster',
        description: '15kg capacity coffee roaster with digital controls, cooling tray, and chaff collector. Perfect for coffee shops and roasting businesses.',
        price: 82000,
        moq: 1,
        categoryId: 'home',
        weight: 125.0,
        volume: 1.4,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800',
      },
      {
        id: 'prod-039',
        name: 'LED Video Wall Display',
        slug: 'led-video-wall-display',
        description: '3x3 meter LED video wall with high brightness (5000 nits), weatherproof design, and remote control system. Perfect for advertising and events.',
        price: 96000,
        moq: 1,
        categoryId: 'electronics',
        weight: 145.0,
        volume: 1.8,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800',
      },
      {
        id: 'prod-040',
        name: 'Commercial Bakery Oven',
        slug: 'commercial-bakery-oven',
        description: 'Professional deck oven with 3 decks. Steam injection, digital controls, and stone baking surface. Capacity for 60 loaves per batch.',
        price: 91000,
        moq: 1,
        categoryId: 'home',
        weight: 380.0,
        volume: 3.2,
        isFragile: true,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
      },
    ];

    let addedCount = 0;
    let skippedCount = 0;

    // Create products with images
    for (const productData of wholesaleProducts) {
      const { imageUrl, ...product } = productData;
      
      // Check if product already exists
      const existing = await prisma.product.findUnique({
        where: { id: product.id },
      });

      if (existing) {
        console.log(`⏭️  Skipping ${product.name} (already exists)`);
        skippedCount++;
        continue;
      }

      await prisma.product.create({
        data: {
          ...product,
          sellerId: seller.id,
          images: imageUrl ? {
            create: {
              url: imageUrl,
              name: `${product.slug}.jpg`,
              title: product.name,
              sizeBytes: 0,
              fileType: 'PRODUCT_IMAGE' as any,
              uploadedById: seller.id,
            },
          } : undefined,
        },
      });

      console.log(`✅ Added ${product.name} - Kshs ${product.price.toLocaleString()}`);
      addedCount++;
    }

    console.log('\n📦 Summary:');
    console.log(`✅ Added ${addedCount} new wholesale products`);
    console.log(`⏭️  Skipped ${skippedCount} existing products`);
    console.log(`💰 Total product value: Kshs ${wholesaleProducts.reduce((sum, p) => sum + p.price, 0).toLocaleString()}`);
  } catch (error) {
    console.error('❌ Failed to add wholesale products:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
