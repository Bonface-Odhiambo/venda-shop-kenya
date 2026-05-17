import { prisma } from "../lib/prisma";

async function testSellerSession() {
  try {
    // Get the seller user
    const seller = await prisma.user.findUnique({
      where: { email: "principalresearcher138@gmail.com" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        sellerStatus: true,
        storeName: true,
        emailVerified: true,
      },
    });

    if (!seller) {
      console.log("❌ Seller not found!");
      return;
    }

    console.log("\n📊 Seller Account in Database:\n");
    console.log(JSON.stringify(seller, null, 2));

    // Check if there's an active session
    const sessions = await prisma.session.findMany({
      where: { userId: seller.id },
      orderBy: { createdAt: "desc" },
      take: 1,
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    console.log("\n📊 Active Sessions:\n");
    console.log(JSON.stringify(sessions, null, 2));

    // Check accounts
    const accounts = await prisma.account.findMany({
      where: { userId: seller.id },
      select: {
        id: true,
        providerId: true,
        accountId: true,
      },
    });

    console.log("\n📊 Accounts:\n");
    console.log(JSON.stringify(accounts, null, 2));

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testSellerSession();
