import { prisma } from "../lib/prisma";

async function clearSellerSessions() {
  try {
    const seller = await prisma.user.findUnique({
      where: { email: "principalresearcher138@gmail.com" },
      select: { id: true, name: true },
    });

    if (!seller) {
      console.log("❌ Seller not found!");
      return;
    }

    console.log(`🔍 Found seller: ${seller.name} (${seller.id})`);

    // Delete all sessions for this user
    const deletedSessions = await prisma.session.deleteMany({
      where: { userId: seller.id },
    });

    console.log(`✅ Deleted ${deletedSessions.count} session(s)`);
    console.log("\n📝 Next steps:");
    console.log("1. Clear your browser cookies/cache");
    console.log("2. Go to http://localhost:3000/login");
    console.log("3. Login again with:");
    console.log("   Email: principalresearcher138@gmail.com");
    console.log("   Password: Seller@2024#Secure");
    console.log("4. You should now be redirected to /seller dashboard\n");

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

clearSellerSessions();
