import { prisma } from "../lib/prisma";
import { auth } from "../lib/auth";

async function createTestUsers() {
  try {
    console.log("🚀 Creating test users...\n");

    // Get all product categories
    const categories = await prisma.productCategory.findMany({
      select: { id: true, name: true },
    });

    if (categories.length === 0) {
      console.log("⚠️  No product categories found. Please create categories first.");
      return;
    }

    console.log(`📦 Found ${categories.length} product categories\n`);

    // ============================================
    // CREATE SELLER ACCOUNT
    // ============================================
    const sellerEmail = "principalresearcher138@gmail.com";
    const sellerPassword = "Seller@2024#Secure";
    const sellerName = "Test Seller";

    console.log("👤 Creating seller account...");

    // Check if seller already exists
    let seller = await prisma.user.findUnique({
      where: { email: sellerEmail },
    });

    if (seller) {
      console.log("⚠️  Seller already exists. Updating to SELLER role...");
      seller = await prisma.user.update({
        where: { id: seller.id },
        data: {
          role: "SELLER",
          sellerStatus: "APPROVED",
          emailVerified: true,
          storeName: "Test Store - Quality Products",
        },
      });
    } else {
      // Create new seller
      const result = await auth.api.signUpEmail({
        body: {
          email: sellerEmail,
          password: sellerPassword,
          name: sellerName,
        },
      });

      if (!result || !result.user) {
        throw new Error("Failed to create seller user");
      }

      seller = await prisma.user.update({
        where: { id: result.user.id },
        data: {
          role: "SELLER",
          sellerStatus: "APPROVED",
          emailVerified: true,
          storeName: "Test Store - Quality Products",
        },
      });
    }

    console.log("✅ Seller created successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email:", sellerEmail);
    console.log("👤 Name:", sellerName);
    console.log("🔑 Password:", sellerPassword);
    console.log("🏪 Store:", "Test Store - Quality Products");
    console.log("✅ Status: APPROVED");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // ============================================
    // CREATE PRODUCTS FOR SELLER
    // ============================================
    console.log("📦 Creating products for seller...\n");

    const productsData = [
      {
        name: "Premium Wireless Headphones",
        slug: "premium-wireless-headphones",
        description: "High-quality wireless headphones with noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
        price: 8500,
        moq: 1,
        categoryIndex: 0,
        imageUrls: [
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800",
        ],
      },
      {
        name: "Smart Fitness Watch",
        slug: "smart-fitness-watch",
        description: "Track your health and fitness goals with this advanced smartwatch. Features heart rate monitoring, GPS, and water resistance.",
        price: 12000,
        moq: 1,
        categoryIndex: 1 % categories.length,
        imageUrls: [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
        ],
      },
      {
        name: "Organic Coffee Beans - 1kg",
        slug: "organic-coffee-beans-1kg",
        description: "Premium organic coffee beans sourced from local Kenyan farms. Rich flavor and ethically sourced.",
        price: 1500,
        moq: 5,
        categoryIndex: 2 % categories.length,
        imageUrls: [
          "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800",
        ],
      },
      {
        name: "Leather Laptop Bag",
        slug: "leather-laptop-bag",
        description: "Professional leather laptop bag with multiple compartments. Fits up to 15-inch laptops. Durable and stylish.",
        price: 6500,
        moq: 1,
        categoryIndex: 3 % categories.length,
        imageUrls: [
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800",
        ],
      },
      {
        name: "Wireless Gaming Mouse",
        slug: "wireless-gaming-mouse",
        description: "High-precision wireless gaming mouse with customizable RGB lighting and programmable buttons.",
        price: 3500,
        moq: 1,
        categoryIndex: 4 % categories.length,
        imageUrls: [
          "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800",
        ],
      },
      {
        name: "Portable Bluetooth Speaker",
        slug: "portable-bluetooth-speaker",
        description: "Compact and powerful Bluetooth speaker with 360-degree sound. Waterproof and perfect for outdoor use.",
        price: 4500,
        moq: 1,
        categoryIndex: 0,
        imageUrls: [
          "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800",
        ],
      },
    ];

    const createdProducts = [];

    for (const productData of productsData) {
      const category = categories[productData.categoryIndex];
      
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

    console.log(`\n✅ Created ${createdProducts.length} products across ${categories.length} categories\n`);

    // ============================================
    // CREATE DELIVERY PERSON ACCOUNT
    // ============================================
    const deliveryEmail = "seclipsewriters@gmail.com";
    const deliveryPassword = "Delivery@2024#Secure";
    const deliveryName = "Test Delivery Person";

    console.log("🚚 Creating delivery person account...");

    let deliveryPerson = await prisma.user.findUnique({
      where: { email: deliveryEmail },
    });

    if (deliveryPerson) {
      console.log("⚠️  Delivery person already exists. Updating to DELIVERY_PERSON role...");
      deliveryPerson = await prisma.user.update({
        where: { id: deliveryPerson.id },
        data: {
          role: "DELIVERY_PERSON",
          deliveryPersonStatus: "APPROVED",
          emailVerified: true,
          phoneNumber: "+254712345678",
        },
      });
    } else {
      const result = await auth.api.signUpEmail({
        body: {
          email: deliveryEmail,
          password: deliveryPassword,
          name: deliveryName,
        },
      });

      if (!result || !result.user) {
        throw new Error("Failed to create delivery person user");
      }

      deliveryPerson = await prisma.user.update({
        where: { id: result.user.id },
        data: {
          role: "DELIVERY_PERSON",
          deliveryPersonStatus: "APPROVED",
          emailVerified: true,
          phoneNumber: "+254712345678",
        },
      });
    }

    console.log("✅ Delivery person created successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email:", deliveryEmail);
    console.log("👤 Name:", deliveryName);
    console.log("🔑 Password:", deliveryPassword);
    console.log("📱 Phone:", "+254712345678");
    console.log("✅ Status: APPROVED");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // ============================================
    // SUMMARY
    // ============================================
    console.log("🎉 Test users created successfully!\n");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("SELLER ACCOUNT");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("📧 Email:    ", sellerEmail);
    console.log("🔑 Password: ", sellerPassword);
    console.log("🏪 Store:    ", "Test Store - Quality Products");
    console.log("📦 Products: ", createdProducts.length, "products across", categories.length, "categories");
    console.log("\n═══════════════════════════════════════════════════════════");
    console.log("DELIVERY PERSON ACCOUNT");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("📧 Email:    ", deliveryEmail);
    console.log("🔑 Password: ", deliveryPassword);
    console.log("📱 Phone:    ", "+254712345678");
    console.log("\n═══════════════════════════════════════════════════════════");
    console.log("\n✅ You can now login with these accounts at: http://localhost:3000/login");
    console.log("✅ No document uploads needed - accounts are pre-approved!");
    
  } catch (error) {
    console.error("❌ Error creating test users:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();
