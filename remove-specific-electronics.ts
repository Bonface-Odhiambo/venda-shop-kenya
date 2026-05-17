import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Specific electronic items to remove immediately
const itemsToRemove = [
  "Commercial Refrigerator Double Door",
  "Security Camera System CCTV",
  "Water Dispenser Hot & Cold"
];

async function removeSpecificElectronics() {
  try {
    console.log('🚨 REMOVING SPECIFIC ELECTRONIC ITEMS ASAP...');

    // Find items to remove (case-insensitive search across all sellers)
    const itemsToDelete = await prisma.product.findMany({
      where: {
        OR: itemsToRemove.map(name => ({
          name: {
            contains: name,
            mode: 'insensitive'
          }
        }))
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    console.log(`📊 Found ${itemsToDelete.length} items to remove IMMEDIATELY:`);
    
    itemsToDelete.forEach((item, index) => {
      console.log(`${index + 1}. ${item.name} (ID: ${item.id})`);
      console.log(`   Seller: ${item.seller.name} (${item.seller.email})`);
      console.log(`   Price: KES ${item.price} | MOQ: ${item.moq}`);
      console.log('');
    });

    if (itemsToDelete.length === 0) {
      console.log('✅ No matching items found - they may have already been removed');
      return;
    }

    // Get item IDs to delete
    const itemIdsToDelete = itemsToDelete.map(item => item.id);

    // Delete related data first
    console.log('🗑️  Removing related data...');
    
    const deletedOrderItems = await prisma.orderItem.deleteMany({
      where: { productId: { in: itemIdsToDelete } }
    });
    console.log(`📦 Deleted ${deletedOrderItems.count} order items`);

    const deletedReviews = await prisma.productReview.deleteMany({
      where: { productId: { in: itemIdsToDelete } }
    });
    console.log(`⭐ Deleted ${deletedReviews.count} product reviews`);

    const deletedWishlistItems = await prisma.wishlistItem.deleteMany({
      where: { productId: { in: itemIdsToDelete } }
    });
    console.log(`❤️  Deleted ${deletedWishlistItems.count} wishlist items`);

    // Delete the products
    const deletedProducts = await prisma.product.deleteMany({
      where: { id: { in: itemIdsToDelete } }
    });
    console.log(`🗑️  DELETED ${deletedProducts.count} ELECTRONIC PRODUCTS!`);

    console.log(`\n🎉 IMMEDIATE REMOVAL COMPLETE!`);
    console.log(`📊 Summary:`);
    console.log(`   - Removed: ${deletedProducts.count} electronic products`);
    console.log(`   - Cleaned: All related data (orders, reviews, wishlists)`);
    console.log(`   - Status: ELECTRONIC ITEMS ELIMINATED`);

  } catch (error) {
    console.error('❌ Error during removal:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the function immediately
removeSpecificElectronics();
