import { prisma } from "../lib/prisma";

async function addImagesToSeedProducts() {
  try {
    console.log("🖼️  Adding images to seed products...\n");

    const productImages = [
      { id: 'prod-001', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800' },
      { id: 'prod-002', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' },
      { id: 'prod-003', imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800' },
      { id: 'prod-004', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800' },
      { id: 'prod-005', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800' },
      { id: 'prod-006', imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800' },
      { id: 'prod-007', imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800' },
      { id: 'prod-008', imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800' },
      { id: 'prod-009', imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800' },
      { id: 'prod-010', imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800' },
      { id: 'prod-011', imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800' },
      { id: 'prod-012', imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800' },
      { id: 'prod-013', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800' },
      { id: 'prod-014', imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800' },
      { id: 'prod-015', imageUrl: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=800' },
      { id: 'prod-016', imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800' },
      { id: 'prod-017', imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800' },
      { id: 'prod-018', imageUrl: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800' },
      { id: 'prod-019', imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800' },
      { id: 'prod-020', imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800' },
    ];

    for (const { id, imageUrl } of productImages) {
      const product = await prisma.product.findUnique({
        where: { id },
        include: { images: true, seller: true },
      });

      if (!product) {
        console.log(`⚠️  Product ${id} not found, skipping...`);
        continue;
      }

      if (product.images.length > 0) {
        console.log(`✓ Product ${product.name} already has ${product.images.length} image(s)`);
        continue;
      }

      await prisma.file.create({
        data: {
          url: imageUrl,
          name: `${product.slug}.jpg`,
          title: product.name,
          sizeBytes: 0,
          productId: product.id,
          fileType: 'PRODUCT_IMAGE',
          uploadedById: product.sellerId,
        },
      });

      console.log(`✅ Added image to: ${product.name}`);
    }

    console.log("\n✅ Image addition complete!");
  } catch (error) {
    console.error("❌ Error adding images:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

addImagesToSeedProducts();
