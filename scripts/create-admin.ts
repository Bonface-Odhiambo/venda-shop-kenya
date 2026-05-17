import { prisma } from "../lib/prisma";
import { auth } from "../lib/auth";

async function createAdmin() {
  const email = "graciaariel777@gmail.com";
  const password = "V9#pLw3u@Qz!8ErB";
  const name = "Admin User";

  try {
    // Check if any admin exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: "ADMIN" }
    });

    if (existingAdmin) {
      console.log("⚠️  An admin user already exists. Removing old admin...");
      console.log("Old Admin Email:", existingAdmin.email);
      
      // Revert old admin to BUYER role
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: { role: "BUYER" }
      });
      
      console.log("✅ Old admin reverted to BUYER role");
    }

    // Check if email exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      console.log("⚠️  User with this email exists. Updating to ADMIN role...");
      
      // Update existing user to ADMIN
      await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          role: "ADMIN",
          emailVerified: true,
          name: name,
        },
      });

      console.log("✅ User updated to ADMIN successfully!");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📧 Email:", email);
      console.log("👤 Name:", name);
      console.log("🔑 Password: (unchanged - use your existing password)");
      console.log("🛡️  Role: ADMIN");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("\n🎉 You can now login at: http://localhost:3000/login");
      return;
    }

    // Use Better Auth to create user with hashed password
    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });

    if (!result || !result.user) {
      throw new Error("Failed to create user");
    }

    // Update user role to ADMIN
    await prisma.user.update({
      where: { id: result.user.id },
      data: {
        role: "ADMIN",
        emailVerified: true,
      },
    });

    console.log("✅ Admin user created successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email:", email);
    console.log("👤 Name:", name);
    console.log("🔑 Password:", password);
    console.log("🛡️  Role: ADMIN");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n🎉 You can now login at: http://localhost:3000/login");
    
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
