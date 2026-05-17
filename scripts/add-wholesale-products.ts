import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting wholesale products addition...');

  // Find the seller
  const seller = await prisma.user.findUnique({
    where: { email: 'principalresearcher138@gmail.com' },
  });

  if (!seller) {
    throw new Error('Seller not found with email: principalresearcher138@gmail.com');
  }

  console.log(`Found seller: ${seller.name} (${seller.id})`);

  // Get all categories
  const allCategories = await prisma.productCategory.findMany();
  console.log(`Found ${allCategories.length} categories`);

  if (allCategories.length === 0) {
    throw new Error('No categories found in database');
  }

  // Use first category as fallback
  const defaultCategoryId = allCategories[0].id;

  // Fix broken images for existing products
  console.log('\nFixing broken product images...');
  
  const brokenProducts = await prisma.product.findMany({
    where: {
      sellerId: seller.id,
      OR: [
        { name: { contains: 'Industrial Air' } },
        { name: { contains: 'Deep Freezer' } },
        { name: { contains: 'DSLR' } },
        { name: { contains: 'Camera' } },
      ],
    },
    include: { images: true },
  });

  const imageUpdates = [
    {
      searchTerm: 'Air Conditioning',
      newUrl: 'https://images.unsplash.com/photo-1635274531661-1c5e6a49e9fc?w=800',
      name: 'Industrial AC Unit',
    },
    {
      searchTerm: 'Freezer',
      newUrl: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800',
      name: 'Commercial Freezer',
    },
    {
      searchTerm: 'Camera',
      newUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800',
      name: 'Professional Camera',
    },
  ];

  for (const product of brokenProducts) {
    const update = imageUpdates.find(u => product.name.includes(u.searchTerm));
    if (update && product.images.length > 0) {
      await prisma.file.update({
        where: { id: product.images[0].id },
        data: { url: update.newUrl },
      });
      console.log(`✓ Fixed image for: ${product.name}`);
    }
  }

  // New wholesale products with working Unsplash images
  const newProducts = [
    {
      name: 'Commercial Coffee Machine Pro',
      description: 'Professional-grade espresso machine for cafes and restaurants. Dual boiler system, automatic milk frother, and programmable settings. Perfect for high-volume coffee service. Includes warranty and training.',
      price: 125000,
      moq: 2,
      imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800',
      weight: 35.0,
      isFragile: true,
    },
    {
      name: 'Industrial Washing Machine 20KG',
      description: 'Heavy-duty commercial washing machine with 20kg capacity. Stainless steel drum, multiple wash programs, and energy-efficient operation. Ideal for laundromats, hotels, and hospitals.',
      price: 185000,
      moq: 1,
      imageUrl: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800',
      weight: 120.0,
      isFragile: false,
    },
    {
      name: 'Office Desk Set - Ergonomic (Bulk 10)',
      description: 'Modern ergonomic office desk with cable management. Includes adjustable height feature, spacious work surface, and durable construction. Sold in sets of 10 for office setups. Easy assembly included.',
      price: 45000,
      moq: 10,
      imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800',
      weight: 250.0,
      isFragile: false,
    },
    {
      name: 'LED Panel Lights Commercial (Box of 20)',
      description: 'Energy-efficient LED panel lights for commercial spaces. 600x600mm size, 40W power, 4000K neutral white. Perfect for offices, schools, and retail stores. Sold in boxes of 20. 50,000 hour lifespan.',
      price: 28000,
      moq: 5,
      imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800',
      weight: 15.0,
      isFragile: true,
    },
    {
      name: 'Commercial Blender Industrial 2000W',
      description: 'Heavy-duty commercial blender with 2000W motor. 2-liter capacity, stainless steel blades, and variable speed control. Perfect for smoothie bars, restaurants, and juice shops. NSF certified.',
      price: 35000,
      moq: 3,
      imageUrl: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=800',
      weight: 8.5,
      isFragile: true,
    },
    {
      name: 'Security Camera System CCTV (8-Pack)',
      description: 'Complete CCTV security system with 8 HD cameras, DVR, and cables. Night vision, motion detection, and remote viewing via mobile app. Perfect for warehouses, offices, and retail stores. 1080p resolution.',
      price: 75000,
      moq: 1,
      imageUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800',
      weight: 12.0,
      isFragile: true,
    },
    {
      name: 'Warehouse Shelving Units Heavy Duty (Set of 5)',
      description: 'Heavy-duty industrial shelving units. Each unit: 2m height, 1m width, 500kg capacity per shelf. Powder-coated steel construction. Sold in sets of 5 units. Perfect for warehouse organization.',
      price: 65000,
      moq: 5,
      imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800',
      weight: 180.0,
      isFragile: false,
    },
    {
      name: 'Commercial Microwave Oven 1800W',
      description: 'Heavy-duty commercial microwave for restaurants and cafes. 1800W power, 34-liter capacity, stainless steel interior, and programmable settings. Built for continuous use. 5-year warranty.',
      price: 42000,
      moq: 2,
      imageUrl: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800',
      weight: 28.0,
      isFragile: true,
    },
    {
      name: 'Office Chair Ergonomic (Bulk Pack of 20)',
      description: 'Ergonomic office chairs with lumbar support. Adjustable height, breathable mesh back, and 360-degree swivel. Perfect for office setups. Sold in packs of 20. Weight capacity: 120kg.',
      price: 85000,
      moq: 20,
      imageUrl: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800',
      weight: 220.0,
      isFragile: false,
    },
    {
      name: 'Restaurant Gas Cooker 6-Burner Commercial',
      description: 'Commercial 6-burner gas cooker with oven. Stainless steel construction, heavy-duty cast iron grates, and safety valves. Perfect for restaurants and catering. Gas certified.',
      price: 95000,
      moq: 1,
      imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800',
      weight: 85.0,
      isFragile: false,
    },
    {
      name: 'Plastic Storage Bins Industrial (Set of 50)',
      description: 'Stackable plastic storage bins for warehouses. 60-liter capacity each, durable construction, and ventilated design. Perfect for inventory organization. Sold in sets of 50. UV resistant.',
      price: 35000,
      moq: 50,
      imageUrl: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=800',
      weight: 125.0,
      isFragile: false,
    },
    {
      name: 'Commercial Vacuum Cleaner Industrial Wet/Dry',
      description: 'Industrial wet/dry vacuum cleaner. 80-liter capacity, 3000W motor, HEPA filtration. Includes multiple attachments. Perfect for hotels, cleaning services, and warehouses.',
      price: 48000,
      moq: 2,
      imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800',
      weight: 18.0,
      isFragile: false,
    },
    {
      name: 'Water Dispenser Commercial Hot & Cold',
      description: 'Commercial water dispenser with hot and cold functions. Stainless steel construction, 20-liter capacity, energy-efficient. Perfect for offices, gyms, and waiting areas. Child safety lock included.',
      price: 22000,
      moq: 5,
      imageUrl: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800',
      weight: 15.0,
      isFragile: true,
    },
    {
      name: 'Industrial Fan Stand 26 Inch (Pack of 10)',
      description: 'Heavy-duty industrial stand fans. 26-inch diameter, 3-speed settings, oscillating function. Metal construction for durability. Sold in packs of 10. Perfect for warehouses and factories.',
      price: 38000,
      moq: 10,
      imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
      weight: 65.0,
      isFragile: false,
    },
    {
      name: 'Commercial Rice Cooker 10L Restaurant',
      description: 'Large capacity commercial rice cooker. 10-liter capacity, non-stick inner pot, automatic keep-warm function. Perfect for restaurants, canteens, and catering. Cooks up to 50 servings.',
      price: 18000,
      moq: 3,
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800',
      weight: 12.0,
      isFragile: true,
    },
  ];

  console.log(`\nAdding ${newProducts.length} new wholesale products...`);

  for (const productData of newProducts) {
    const baseSlug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = `${baseSlug}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    
    const product = await prisma.product.create({
      data: {
        id: `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: productData.name,
        slug: slug,
        description: productData.description,
        price: productData.price,
        moq: productData.moq,
        weight: productData.weight,
        isFragile: productData.isFragile,
        categoryId: defaultCategoryId,
        sellerId: seller.id,
      },
    });

    // Add image file
    await prisma.file.create({
      data: {
        url: productData.imageUrl,
        name: `${slug}-image.jpg`,
        title: productData.name,
        sizeBytes: 0,
        fileType: 'PRODUCT_IMAGE',
        productId: product.id,
        uploadedById: seller.id,
      },
    });

    console.log(`✓ Added: ${product.name} (MOQ: ${product.moq}, Price: KES ${product.price.toLocaleString()})`);
  }

  console.log('\n✅ All products added successfully!');
  console.log(`\nSummary:`);
  console.log(`- Fixed broken images for existing products`);
  console.log(`- Added ${newProducts.length} new wholesale products`);
  console.log(`- All products assigned to seller: ${seller.email}`);
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
