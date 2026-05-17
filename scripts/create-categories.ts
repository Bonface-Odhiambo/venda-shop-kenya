import { prisma } from "../lib/prisma";

async function createCategories() {
  try {
    console.log("🏷️  Creating product categories...\n");

    const categories = [
      {
        id: "cat_electronics",
        name: "Electronics",
        description: "Electronic devices, gadgets, and accessories",
      },
      {
        id: "cat_fashion",
        name: "Fashion & Clothing",
        description: "Clothing, shoes, and fashion accessories",
      },
      {
        id: "cat_food",
        name: "Food & Beverages",
        description: "Food items, drinks, and groceries",
      },
      {
        id: "cat_home",
        name: "Home & Living",
        description: "Home decor, furniture, and household items",
      },
      {
        id: "cat_beauty",
        name: "Beauty & Health",
        description: "Beauty products, cosmetics, and health items",
      },
      {
        id: "cat_sports",
        name: "Sports & Outdoors",
        description: "Sports equipment, outdoor gear, and fitness items",
      },
      {
        id: "cat_books",
        name: "Books & Stationery",
        description: "Books, office supplies, and stationery",
      },
      {
        id: "cat_toys",
        name: "Toys & Games",
        description: "Toys, games, and entertainment items",
      },
    ];

    for (const category of categories) {
      const existing = await prisma.productCategory.findUnique({
        where: { id: category.id },
      });

      if (existing) {
        console.log(`  ⚠️  ${category.name} already exists`);
      } else {
        await prisma.productCategory.create({
          data: category,
        });
        console.log(`  ✅ Created: ${category.name}`);
      }
    }

    console.log("\n✅ Product categories setup complete!\n");

    // Show all categories
    const allCategories = await prisma.productCategory.findMany({
      select: { id: true, name: true, description: true },
    });

    console.log("📦 Available categories:");
    allCategories.forEach((cat) => {
      console.log(`  • ${cat.name} - ${cat.description}`);
    });

  } catch (error) {
    console.error("❌ Error creating categories:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createCategories();
