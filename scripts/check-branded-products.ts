import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// List of common brand names to check for
const brandNames = [
  'Nike', 'Adidas', 'Puma', 'Reebok', 'Under Armour',
  'Apple', 'Samsung', 'Sony', 'LG', 'Canon', 'Nikon',
  'Gucci', 'Prada', 'Louis Vuitton', 'Chanel', 'Versace',
  'Microsoft', 'Dell', 'HP', 'Lenovo', 'Asus',
  'Rolex', 'Omega', 'Casio', 'Seiko',
  'Coca-Cola', 'Pepsi', 'Nestle',
];

async function checkBrandedProducts() {
  console.log('🔍 Checking for branded products...\n');

  try {
    // Get all products
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        seller: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    console.log(`📦 Total products in database: ${products.length}\n`);

    const brandedProducts: any[] = [];

    // Check each product for brand names (using word boundaries to avoid false positives)
    products.forEach((product) => {
      const searchText = `${product.name} ${product.description}`;
      
      const foundBrands = brandNames.filter((brand) => {
        // Use word boundary regex to match whole words only
        const regex = new RegExp(`\\b${brand}\\b`, 'i');
        return regex.test(searchText);
      });

      if (foundBrands.length > 0) {
        brandedProducts.push({
          id: product.id,
          name: product.name,
          brands: foundBrands,
          seller: product.seller,
        });
      }
    });

    if (brandedProducts.length === 0) {
      console.log('✅ SUCCESS: No branded products found!');
      console.log('✅ Your store is compliant with Paystack requirements.');
      console.log('✅ All products use generic descriptions.\n');
    } else {
      console.log('⚠️  WARNING: Found branded products:\n');
      brandedProducts.forEach((product) => {
        console.log(`❌ Product: ${product.name}`);
        console.log(`   ID: ${product.id}`);
        console.log(`   Brands detected: ${product.brands.join(', ')}`);
        console.log(`   Seller: ${product.seller.name} (${product.seller.email})`);
        console.log('');
      });
      console.log(`⚠️  Total branded products: ${brandedProducts.length}`);
      console.log('⚠️  These should be removed or renamed before Paystack approval.\n');
    }

    // Summary
    console.log('📊 Summary:');
    console.log(`   Total products: ${products.length}`);
    console.log(`   Generic products: ${products.length - brandedProducts.length}`);
    console.log(`   Branded products: ${brandedProducts.length}`);
    console.log(`   Compliance status: ${brandedProducts.length === 0 ? '✅ PASS' : '❌ FAIL'}\n`);

  } catch (error) {
    console.error('❌ Error checking products:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkBrandedProducts();
