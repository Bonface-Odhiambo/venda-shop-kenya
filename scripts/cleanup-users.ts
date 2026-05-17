/**
 * Script to remove all users except the admin
 * Run with: npx tsx scripts/cleanup-users.ts
 */

import { prisma } from "../lib/prisma";

const ADMIN_EMAIL = "seclipsewriters@gmail.com";

async function cleanupUsers() {
  try {
    console.log("🔍 Checking for admin user...");
    
    // First, verify the admin user exists
    const adminUser = await prisma.user.findUnique({
      where: { email: ADMIN_EMAIL },
      select: { id: true, email: true, name: true, role: true }
    });

    if (!adminUser) {
      console.error(`❌ Admin user with email ${ADMIN_EMAIL} not found!`);
      console.error("Cannot proceed with cleanup. Please verify the admin email.");
      process.exit(1);
    }

    console.log(`✅ Admin user found:`);
    console.log(`   - Email: ${adminUser.email}`);
    console.log(`   - Name: ${adminUser.name}`);
    console.log(`   - Role: ${adminUser.role}`);
    console.log(`   - ID: ${adminUser.id}`);

    // Count total users before deletion
    const totalUsers = await prisma.user.count();
    console.log(`\n📊 Total users in database: ${totalUsers}`);

    if (totalUsers === 1) {
      console.log("✅ Only admin user exists. No cleanup needed.");
      process.exit(0);
    }

    console.log(`\n⚠️  About to delete ${totalUsers - 1} user(s)...`);
    console.log("⏳ Starting deletion process...\n");

    // Get all user IDs except admin
    const usersToDelete = await prisma.user.findMany({
      where: {
        email: {
          not: ADMIN_EMAIL
        }
      },
      select: { id: true }
    });

    const userIdsToDelete = usersToDelete.map((u: { id: string }) => u.id);

    if (userIdsToDelete.length === 0) {
      console.log("✅ No users to delete.");
      process.exit(0);
    }

    console.log(`🗑️  Deleting related data for ${userIdsToDelete.length} user(s)...`);

    // Delete related data in the correct order to avoid foreign key constraints
    // 1. Delete OTPs
    const otpResult = await prisma.oTP.deleteMany({
      where: { userId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${otpResult.count} OTP(s)`);

    // 2. Delete order items (must be before orders)
    const orderItemResult = await prisma.orderItem.deleteMany({
      where: {
        order: {
          userId: { in: userIdsToDelete }
        }
      }
    });
    console.log(`   - Deleted ${orderItemResult.count} order item(s)`);

    // 3. Delete transactions
    const transactionResult = await prisma.transaction.deleteMany({
      where: {
        order: {
          userId: { in: userIdsToDelete }
        }
      }
    });
    console.log(`   - Deleted ${transactionResult.count} transaction(s)`);

    // 4. Delete order history items
    const orderHistoryResult = await prisma.orderHistoryItem.deleteMany({
      where: {
        order: {
          userId: { in: userIdsToDelete }
        }
      }
    });
    console.log(`   - Deleted ${orderHistoryResult.count} order history item(s)`);

    // 5. Delete orders
    const orderResult = await prisma.order.deleteMany({
      where: { userId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${orderResult.count} order(s)`);

    // 6. Delete products (and their images will cascade)
    const productResult = await prisma.product.deleteMany({
      where: { sellerId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${productResult.count} product(s)`);

    // 7. Delete files (KYC documents, etc.)
    const fileResult = await prisma.file.deleteMany({
      where: { uploadedById: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${fileResult.count} file(s)`);

    // 8. Delete deal requests
    const dealResult = await prisma.dealRequest.deleteMany({
      where: { userId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${dealResult.count} deal request(s)`);

    // 9. Delete sessions
    const sessionResult = await prisma.session.deleteMany({
      where: { userId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${sessionResult.count} session(s)`);

    // 10. Delete accounts
    const accountResult = await prisma.account.deleteMany({
      where: { userId: { in: userIdsToDelete } }
    });
    console.log(`   - Deleted ${accountResult.count} account(s)`);

    // 11. Finally, delete the users
    const result = await prisma.user.deleteMany({
      where: {
        email: {
          not: ADMIN_EMAIL
        }
      }
    });

    console.log(`\n✅ Successfully deleted ${result.count} user(s)`);

    // Verify only admin remains
    const remainingUsers = await prisma.user.findMany({
      select: { id: true, email: true, name: true, role: true }
    });

    console.log(`\n📊 Remaining users: ${remainingUsers.length}`);
    remainingUsers.forEach((user: { email: string; role: string }) => {
      console.log(`   - ${user.email} (${user.role})`);
    });

    console.log("\n✅ Cleanup completed successfully!");

  } catch (error) {
    console.error("❌ Error during cleanup:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the cleanup
cleanupUsers();
