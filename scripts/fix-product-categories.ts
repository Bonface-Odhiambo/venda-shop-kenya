import { prisma } from "../lib/prisma";

async function fixProductCategories() {
  try {
    console.log("🔧 Fixing product categories...\n");

    // Get all categories
    const categories = await prisma.productCategory.findMany({
      select: { id: true, name: true },
    });

    console.log(`📦 Found ${categories.length} categories:\n`);
    categories.forEach((cat, idx) => {
      console.log(`  ${idx + 1}. ${cat.name} (${cat.id})`);
    });
    console.log();

    // Find appropriate categories
    const findCategory = (searchTerms: string[]) => {
      for (const term of searchTerms) {
        const found = categories.find(c => 
          c.name.toLowerCase().includes(term.toLowerCase())
        );
        if (found) return found;
      }
      return categories[0]; // Fallback to first category
    };

    const electronicsCategory = findCategory(["electronics", "phone", "tablet", "computer", "tech"]);
    const fashionCategory = findCategory(["fashion", "clothes", "clothing", "apparel"]);
    const foodCategory = findCategory(["food", "grocery", "beverage", "drink"]);
    const accessoriesCategory = findCategory(["accessories", "bag", "leather"]);
    const beautyCategory = findCategory(["beauty", "health", "wellness"]);

    console.log("🎯 Category mappings:");
    console.log(`  Electronics: ${electronicsCategory.name}`);
    console.log(`  Fashion: ${fashionCategory.name}`);
    console.log(`  Food: ${foodCategory.name}`);
    console.log(`  Accessories: ${accessoriesCategory.name}`);
    console.log(`  Beauty: ${beautyCategory.name}\n`);

    // Get all products
    const products = await prisma.product.findMany({
      select: { id: true, name: true, slug: true, categoryId: true },
    });

    console.log(`📦 Found ${products.length} products to categorize\n`);

    // Map products to correct categories
    const productCategoryMap: Record<string, string> = {
      "premium-wireless-headphones": electronicsCategory.id,
      "smart-fitness-watch": electronicsCategory.id,
      "organic-coffee-beans-1kg": foodCategory.id,
      "leather-laptop-bag": accessoriesCategory.id,
      "wireless-gaming-mouse": electronicsCategory.id,
      "portable-bluetooth-speaker": electronicsCategory.id,
    };

    // Update each product
    for (const product of products) {
      const newCategoryId = productCategoryMap[product.slug];
      
      if (newCategoryId && newCategoryId !== product.categoryId) {
        const newCategory = categories.find(c => c.id === newCategoryId);
        const oldCategory = categories.find(c => c.id === product.categoryId);
        
        await prisma.product.update({
          where: { id: product.id },
          data: { categoryId: newCategoryId },
        });

        console.log(`  ✅ ${product.name}`);
        console.log(`     ${oldCategory?.name} → ${newCategory?.name}\n`);
      }
    }

    console.log("✅ Product categories fixed successfully!\n");

    // Show final product distribution
    const productsByCategory = await prisma.product.groupBy({
      by: ['categoryId'],
      _count: true,
    });

    console.log("📊 Products per category:");
    for (const group of productsByCategory) {
      const category = categories.find(c => c.id === group.categoryId);
      console.log(`  ${category?.name}: ${group._count} products`);
    }

  } catch (error) {
    console.error("❌ Error fixing product categories:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixProductCategories();
