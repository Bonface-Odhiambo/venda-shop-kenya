/**
 * Check user verification status
 */

import { prisma } from "../lib/prisma";

async function checkUser() {
  const user = await prisma.user.findUnique({
    where: { email: "siddikkalig@gmail.com" },
    select: {
      id: true,
      email: true,
      name: true,
      emailVerified: true,
      createdAt: true,
    }
  });

  console.log("User data:", user);

  // Check for verification tokens
  const verifications = await prisma.verification.findMany({
    where: {
      identifier: "siddikkalig@gmail.com"
    }
  });

  console.log("Verification records:", verifications);

  await prisma.$disconnect();
}

checkUser();
