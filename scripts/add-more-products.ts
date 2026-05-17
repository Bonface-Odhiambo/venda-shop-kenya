import { prisma } from "../lib/prisma";

async function addMoreProducts() {
  try {
    console.log("🚀 Adding more products for seller...\n");

    // Get the seller
    const seller = await prisma.user.findUnique({
      where: { email: "principalresearcher138@gmail.com" },
    });

    if (!seller) {
      console.log("❌ Seller not found!");
      return;
    }

    console.log(`✅ Found seller: ${seller.name}\n`);

    // Get all categories
    const categories = await prisma.productCategory.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });

    console.log(`📦 Found ${categories.length} categories\n`);

    // Products mapped to appropriate categories
    const productsData = [
      // Fashion
      {
        name: "Men's Cotton T-Shirt",
        slug: "mens-cotton-tshirt",
        description: "Comfortable 100% cotton t-shirt available in multiple colors. Perfect for casual wear.",
        price: 1200,
        moq: 3,
        categoryName: "Fashion",
        imageUrls: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800"],
      },
      // TVs and Audio
      {
        name: "32-inch Smart TV",
        slug: "32inch-smart-tv",
        description: "HD Smart TV with built-in WiFi and streaming apps. Perfect for small rooms.",
        price: 25000,
        moq: 1,
        categoryName: "TVs and Audio",
        imageUrls: ["https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800"],
      },
      // Appliances
      {
        name: "Electric Kettle 1.7L",
        slug: "electric-kettle-17l",
        description: "Fast boiling electric kettle with auto shut-off feature. 1.7L capacity.",
        price: 2500,
        moq: 2,
        categoryName: "Appliances",
        imageUrls: ["https://images.unsplash.com/photo-1563298723-dcfebaa392e3?w=800"],
      },
      // Health and Beauty
      {
        name: "Organic Face Cream",
        slug: "organic-face-cream",
        description: "Natural organic face cream with vitamin E and aloe vera. Suitable for all skin types.",
        price: 1800,
        moq: 2,
        categoryName: "Health and Beauty",
        imageUrls: ["https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800"],
      },
      // Home and Office
      {
        name: "Ergonomic Office Chair",
        slug: "ergonomic-office-chair",
        description: "Comfortable office chair with lumbar support and adjustable height. Perfect for long work hours.",
        price: 15000,
        moq: 1,
        categoryName: "Home and Office",
        imageUrls: ["https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800"],
      },
      // Computing
      {
        name: "Wireless Keyboard and Mouse Combo",
        slug: "wireless-keyboard-mouse-combo",
        description: "Ergonomic wireless keyboard and mouse set with long battery life.",
        price: 4500,
        moq: 1,
        categoryName: "Computing",
        imageUrls: ["https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800"],
      },
      // Supermarket
      {
        name: "Premium Rice - 5kg",
        slug: "premium-rice-5kg",
        description: "High-quality basmati rice. Perfect for everyday meals.",
        price: 800,
        moq: 10,
        categoryName: "Supermarket",
        imageUrls: ["https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800"],
      },
      // Perfumes
      {
        name: "Luxury Eau de Parfum",
        slug: "luxury-eau-de-parfum",
        description: "Long-lasting premium perfume with floral notes. 100ml bottle.",
        price: 5500,
        moq: 1,
        categoryName: "Perfumes",
        imageUrls: ["https://images.unsplash.com/photo-1541643600914-78b084683601?w=800"],
      },
      // Baby Products
      {
        name: "Baby Diaper Pack - Size 3",
        slug: "baby-diaper-pack-size3",
        description: "Soft and absorbent baby diapers. Pack of 50 pieces.",
        price: 1500,
        moq: 5,
        categoryName: "Baby Products",
        imageUrls: ["https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800"],
      },
      // Automobile
      {
        name: "Car Phone Holder",
        slug: "car-phone-holder",
        description: "Universal car phone mount with 360-degree rotation. Fits all phone sizes.",
        price: 800,
        moq: 3,
        categoryName: "Automobile",
        imageUrls: ["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800"],
      },
      // Sporting Goods
      {
        name: "Yoga Mat Premium",
        slug: "yoga-mat-premium",
        description: "Non-slip yoga mat with carrying strap. 6mm thickness for extra comfort.",
        price: 2500,
        moq: 2,
        categoryName: "Sporting Goods",
        imageUrls: ["https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800"],
      },
      // Garden and Outdoors
      {
        name: "Garden Tool Set",
        slug: "garden-tool-set",
        description: "Complete 5-piece garden tool set with ergonomic handles.",
        price: 3500,
        moq: 1,
        categoryName: "Garden and Outdoors",
        imageUrls: ["https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800"],
      },
      // Pet Supplies
      {
        name: "Dog Food Premium - 10kg",
        slug: "dog-food-premium-10kg",
        description: "Nutritious dog food with real meat and vegetables. Suitable for all breeds.",
        price: 4500,
        moq: 3,
        categoryName: "Pet Supplies",
        imageUrls: ["https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800"],
      },
      // Toys and Games
      {
        name: "Educational Building Blocks",
        slug: "educational-building-blocks",
        description: "Colorful building blocks set for kids. Develops creativity and motor skills.",
        price: 2000,
        moq: 2,
        categoryName: "Toys and Games",
        imageUrls: ["https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800"],
      },
      // Gaming
      {
        name: "Gaming Headset RGB",
        slug: "gaming-headset-rgb",
        description: "Professional gaming headset with surround sound and RGB lighting.",
        price: 6500,
        moq: 1,
        categoryName: "Gaming",
        imageUrls: ["https://images.unsplash.com/photo-1599669454699-248893623440?w=800"],
      },
      // Livestock and Agriculture
      {
        name: "Organic Fertilizer - 25kg",
        slug: "organic-fertilizer-25kg",
        description: "Natural organic fertilizer for healthy plant growth. Suitable for all crops.",
        price: 2500,
        moq: 5,
        categoryName: "Livestock and Agriculture",
        imageUrls: ["https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800"],
      },
      // Musical Instruments
      {
        name: "Acoustic Guitar Beginner",
        slug: "acoustic-guitar-beginner",
        description: "Quality acoustic guitar perfect for beginners. Includes carrying case.",
        price: 12000,
        moq: 1,
        categoryName: "Musical Instruments",
        imageUrls: ["https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800"],
      },
      // Industrial and Scientific
      {
        name: "Digital Multimeter",
        slug: "digital-multimeter",
        description: "Professional digital multimeter for electrical measurements. Auto-ranging.",
        price: 3500,
        moq: 2,
        categoryName: "Industrial and Scientific",
        imageUrls: ["https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800"],
      },
      // Books, Movies and Music
      {
        name: "Bestseller Novel Collection",
        slug: "bestseller-novel-collection",
        description: "Set of 5 popular bestselling novels. Perfect for book lovers.",
        price: 3000,
        moq: 1,
        categoryName: "Books, Movies and Music",
        imageUrls: ["https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800"],
      },
      // Services
      {
        name: "Professional Photography Session",
        slug: "professional-photography-session",
        description: "2-hour professional photography session with edited photos delivered digitally.",
        price: 8000,
        moq: 1,
        categoryName: "Services",
        imageUrls: ["https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800"],
      },
      // Additional products for existing categories
      {
        name: "Women's Denim Jeans",
        slug: "womens-denim-jeans",
        description: "Stylish high-waist denim jeans. Available in multiple sizes.",
        price: 2500,
        moq: 2,
        categoryName: "Fashion",
        imageUrls: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=800"],
      },
      {
        name: "Microwave Oven 20L",
        slug: "microwave-oven-20l",
        description: "Compact microwave oven with multiple power settings. 20L capacity.",
        price: 8500,
        moq: 1,
        categoryName: "Appliances",
        imageUrls: ["https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800"],
      },
      {
        name: "LED Desk Lamp",
        slug: "led-desk-lamp",
        description: "Adjustable LED desk lamp with touch control and USB charging port.",
        price: 2200,
        moq: 2,
        categoryName: "Home and Office",
        imageUrls: ["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"],
      },
      {
        name: "Laptop Backpack",
        slug: "laptop-backpack",
        description: "Water-resistant laptop backpack with multiple compartments. Fits up to 17-inch laptops.",
        price: 3500,
        moq: 2,
        categoryName: "Computing",
        imageUrls: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800"],
      },
    ];

    console.log(`📦 Creating ${productsData.length} new products...\n`);

    const createdProducts = [];
    let skippedCount = 0;

    for (const productData of productsData) {
      // Find the category
      const category = categories.find(c => 
        c.name.toLowerCase() === productData.categoryName.toLowerCase()
      );

      if (!category) {
        console.log(`  ⚠️  Category not found: ${productData.categoryName} - Skipping ${productData.name}`);
        skippedCount++;
        continue;
      }

      // Check if product already exists
      const existing = await prisma.product.findUnique({
        where: { slug: productData.slug },
      });

      if (existing) {
        console.log(`  ⏭️  Already exists: ${productData.name}`);
        continue;
      }

      // Generate unique product ID
      const productId = `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const product = await prisma.product.create({
        data: {
          id: productId,
          name: productData.name,
          slug: productData.slug,
          description: productData.description,
          price: productData.price,
          moq: productData.moq,
          sellerId: seller.id,
          categoryId: category.id,
          images: {
            create: productData.imageUrls.map((url, index) => ({
              url,
              name: `${productData.slug}-${index + 1}.jpg`,
              title: `${productData.name} - Image ${index + 1}`,
              sizeBytes: 0,
              fileType: "PRODUCT_IMAGE",
              uploadedById: seller.id,
            })),
          },
        },
      });

      createdProducts.push(product);
      console.log(`  ✅ Created: ${product.name} (${category.name})`);
    }

    console.log(`\n✅ Created ${createdProducts.length} new products`);
    if (skippedCount > 0) {
      console.log(`⚠️  Skipped ${skippedCount} products (category not found)`);
    }

    // Show product distribution
    const productsByCategory = await prisma.product.groupBy({
      by: ['categoryId'],
      _count: true,
      where: { sellerId: seller.id },
    });

    console.log("\n📊 Seller's products per category:");
    for (const group of productsByCategory) {
      const category = categories.find(c => c.id === group.categoryId);
      console.log(`  ${category?.name}: ${group._count} products`);
    }

    const totalProducts = await prisma.product.count({
      where: { sellerId: seller.id },
    });

    console.log(`\n🎉 Total products for ${seller.name}: ${totalProducts}`);

  } catch (error) {
    console.error("❌ Error adding products:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

addMoreProducts();
