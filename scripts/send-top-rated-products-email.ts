/**
 * Example script to send promotional email featuring top-rated products
 * Run with: npx tsx scripts/send-top-rated-products-email.ts
 */

import { prisma } from "../lib/prisma";
import { sendTopRatedProductsEmail, sendPromotionalOfferWithRatings } from "../lib/email-automation";
import { getTopRatedProducts } from "../lib/get-top-rated-products";

async function sendTopRatedProductsPromo() {
  try {
    console.log("🌟 Fetching top-rated products...\n");

    // Get top 5 rated products
    const topProducts = await getTopRatedProducts({
      limit: 5,
      minReviews: 1, // At least 1 review
    });

    if (topProducts.length === 0) {
      console.log("❌ No products with reviews found. Add some reviews first!");
      return;
    }

    console.log(`✅ Found ${topProducts.length} top-rated products:\n`);
    topProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name}`);
      console.log(`   Rating: ${product.avgRating.toFixed(1)} ⭐ (${product.reviewCount} reviews)`);
      console.log(`   Price: KES ${product.price.toLocaleString()}\n`);
    });

    // Get all buyer emails
    const buyers = await prisma.user.findMany({
      where: {
        role: "BUYER",
        emailVerified: true,
      },
      select: {
        email: true,
        name: true,
      },
    });

    console.log(`📧 Found ${buyers.length} verified buyers\n`);

    if (buyers.length === 0) {
      console.log("❌ No verified buyers found!");
      return;
    }

    // Option 1: Send standalone top-rated products email
    console.log("📨 Sending top-rated products email...\n");
    
    await sendTopRatedProductsEmail({
      to: buyers.map(b => b.email),
      title: "Customer Favorites - Top Rated Products This Week",
      description: "Check out what our customers are loving! These highly-rated products are flying off the shelves.",
      products: topProducts,
      ctaText: "Browse All Products",
      ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}`,
    });

    console.log("✅ Top-rated products email sent successfully!\n");

    // Option 2: Send promotional offer with featured top-rated products
    console.log("📨 Sending promotional offer with top-rated products...\n");

    await sendPromotionalOfferWithRatings({
      to: buyers.map(b => b.email),
      title: "Weekend Sale - Customer Favorites",
      description: "Get 20% off our most loved products! Limited time offer on these top-rated items.",
      discountPercentage: 20,
      promoCode: "TOPRATED20",
      expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(), // 3 days from now
      ctaText: "Shop Sale Now",
      ctaUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}`,
      featuredProducts: topProducts.slice(0, 3), // Show top 3 in the promo
    });

    console.log("✅ Promotional email with ratings sent successfully!\n");
    console.log("═══════════════════════════════════════════════════════════");
    console.log("✅ All emails sent successfully!");
    console.log(`📊 Total recipients: ${buyers.length}`);
    console.log(`⭐ Featured products: ${topProducts.length}`);

  } catch (error) {
    console.error("❌ Error sending emails:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
sendTopRatedProductsPromo();
