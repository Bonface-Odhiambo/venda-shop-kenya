import { prisma } from "../lib/prisma";

async function checkSellerStatus() {
  try {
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

    console.log("\n📊 Seller Account Status:\n");
    console.log("ID:", seller.id);
    console.log("Name:", seller.name);
    console.log("Email:", seller.email);
    console.log("Role:", seller.role);
    console.log("Seller Status:", seller.sellerStatus);
    console.log("Store Name:", seller.storeName);
    console.log("Email Verified:", seller.emailVerified);
    console.log("\n");

    if (seller.role !== "SELLER") {
      console.log("⚠️  Issue: Role is not SELLER");
    }

    if (seller.sellerStatus !== "APPROVED") {
      console.log("⚠️  Issue: Seller status is not APPROVED");
    }

    if (!seller.emailVerified) {
      console.log("⚠️  Issue: Email is not verified");
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSellerStatus();
