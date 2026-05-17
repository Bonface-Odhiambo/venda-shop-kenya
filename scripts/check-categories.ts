import { prisma } from "../lib/prisma";

async function checkCategories() {
  try {
    const categories = await prisma.productCategory.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
    });

    console.log("\n📦 Product Categories in Database:");
    console.log("═══════════════════════════════════════════════════════════");
    
    if (categories.length === 0) {
      console.log("⚠️  No categories found in database!");
      console.log("\nTo fix this, run: npm run seed");
    } else {
      console.log(`Found ${categories.length} categories:\n`);
      categories.forEach((cat) => {
        console.log(`✅ ${cat.name} (${cat.id})`);
        if (cat.description) {
          console.log(`   ${cat.description}`);
        }
        console.log("");
      });
    }
    
    console.log("═══════════════════════════════════════════════════════════\n");
  } catch (error) {
    console.error("❌ Error checking categories:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkCategories();
