import { prisma } from "../lib/prisma";

async function addSampleKYCDocuments() {
  console.log("🚀 Adding sample KYC documents to test sellers...\n");

  try {
    // Find all sellers with PENDING or APPROVED status
    const sellers = await prisma.user.findMany({
      where: {
        role: "SELLER",
        sellerStatus: {
          in: ["PENDING", "APPROVED"],
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        sellerStatus: true,
      },
      take: 5, // Limit to first 5 sellers
    });

    if (sellers.length === 0) {
      console.log("❌ No sellers found to add documents to.");
      return;
    }

    console.log(`✅ Found ${sellers.length} sellers\n`);

    // Sample document URLs (using placeholder images and PDFs)
    const sampleDocuments = [
      {
        name: "national-id-front.jpg",
        title: "National ID - Front",
        url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=600&fit=crop",
        sizeBytes: 245000,
      },
      {
        name: "national-id-back.jpg",
        title: "National ID - Back",
        url: "https://images.unsplash.com/photo-1554224311-beee460201f9?w=800&h=600&fit=crop",
        sizeBytes: 238000,
      },
      {
        name: "business-permit.pdf",
        title: "Business Permit Certificate",
        url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        sizeBytes: 156000,
      },
      {
        name: "tax-certificate.jpg",
        title: "KRA Tax Compliance Certificate",
        url: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&h=600&fit=crop",
        sizeBytes: 312000,
      },
      {
        name: "proof-of-address.jpg",
        title: "Proof of Business Address",
        url: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&h=600&fit=crop",
        sizeBytes: 198000,
      },
    ];

    // Add documents to each seller
    for (const seller of sellers) {
      console.log(`📄 Adding documents for: ${seller.name} (${seller.email})`);

      // Check if seller already has documents
      const existingDocs = await prisma.file.count({
        where: {
          uploadedById: seller.id,
          fileType: "KYC_DOCUMENT",
        },
      });

      if (existingDocs > 0) {
        console.log(`   ⚠️  Already has ${existingDocs} documents, skipping...\n`);
        continue;
      }

      // Randomly select 2-4 documents for variety
      const numDocs = Math.floor(Math.random() * 3) + 2; // 2-4 documents
      const selectedDocs = sampleDocuments
        .sort(() => Math.random() - 0.5)
        .slice(0, numDocs);

      // Create the documents
      const createdDocs = await prisma.file.createMany({
        data: selectedDocs.map((doc) => ({
          url: doc.url,
          name: doc.name,
          title: doc.title,
          sizeBytes: doc.sizeBytes,
          fileType: "KYC_DOCUMENT",
          uploadedById: seller.id,
          uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random date within last week
        })),
      });

      console.log(`   ✅ Added ${createdDocs.count} documents\n`);
    }

    // Also add documents to delivery persons if any exist
    const deliveryPersons = await prisma.user.findMany({
      where: {
        role: "DELIVERY_PERSON",
        deliveryPersonStatus: {
          in: ["PENDING", "APPROVED"],
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        deliveryPersonStatus: true,
      },
      take: 3,
    });

    if (deliveryPersons.length > 0) {
      console.log(`\n📦 Found ${deliveryPersons.length} delivery persons\n`);

      const deliveryDocs = [
        {
          name: "drivers-license-front.jpg",
          title: "Driver's License - Front",
          url: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=600&fit=crop",
          sizeBytes: 267000,
        },
        {
          name: "drivers-license-back.jpg",
          title: "Driver's License - Back",
          url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=600&fit=crop",
          sizeBytes: 254000,
        },
        {
          name: "vehicle-registration.pdf",
          title: "Vehicle Registration Certificate",
          url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          sizeBytes: 189000,
        },
      ];

      for (const person of deliveryPersons) {
        console.log(`🚚 Adding documents for: ${person.name} (${person.email})`);

        const existingDocs = await prisma.file.count({
          where: {
            uploadedById: person.id,
            fileType: "KYC_DOCUMENT",
          },
        });

        if (existingDocs > 0) {
          console.log(`   ⚠️  Already has ${existingDocs} documents, skipping...\n`);
          continue;
        }

        const createdDocs = await prisma.file.createMany({
          data: deliveryDocs.map((doc) => ({
            url: doc.url,
            name: doc.name,
            title: doc.title,
            sizeBytes: doc.sizeBytes,
            fileType: "KYC_DOCUMENT",
            uploadedById: person.id,
            uploadedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
          })),
        });

        console.log(`   ✅ Added ${createdDocs.count} documents\n`);
      }
    }

    console.log("\n🎉 Sample KYC documents added successfully!");
    console.log("\n📋 Summary:");
    console.log(`   - Sellers processed: ${sellers.length}`);
    console.log(`   - Delivery persons processed: ${deliveryPersons.length}`);
    console.log("\n💡 You can now view these documents in the admin panel:");
    console.log("   - Navigate to Admin → Seller Management");
    console.log("   - Click the eye icon to view seller details");
    console.log("   - Click 'View Documents' to see the new document viewer in action!");
  } catch (error) {
    console.error("❌ Error adding sample documents:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

addSampleKYCDocuments();
