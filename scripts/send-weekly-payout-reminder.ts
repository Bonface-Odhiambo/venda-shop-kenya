import { prisma } from "../lib/prisma";
import { resend } from "../lib/resend";
import { weeklyPayoutReminderHtml } from "../lib/emailTemplates";
import { getPendingPayouts } from "../lib/payout-service";

/**
 * Send weekly payout reminder to all admin users
 * This script should be run via cron job every Monday morning
 */
async function sendWeeklyPayoutReminder() {
  try {
    console.log("🔔 Starting weekly payout reminder process...");

    // Get all admin users
    const admins = await prisma.user.findMany({
      where: {
        role: "ADMIN",
      },
    });

    if (admins.length === 0) {
      console.log("⚠️ No admin users found");
      return;
    }

    // Get pending payouts
    const pendingPayouts = await getPendingPayouts();

    if (pendingPayouts.length === 0) {
      console.log("✅ No pending payouts - skipping reminder");
      return;
    }

    // Calculate summary
    const totalAmount = pendingPayouts.reduce((sum, p) => sum + p.amount, 0);
    const sellerCount = pendingPayouts.filter(
      (p) => p.recipientType === "SELLER"
    ).length;
    const deliveryPartnerCount = pendingPayouts.filter(
      (p) => p.recipientType === "DELIVERY_PERSON"
    ).length;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const payoutsUrl = `${appUrl}/admin/payouts`;

    // Send email to each admin
    for (const admin of admins) {
      try {
        await resend.emails.send({
          from: process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>",
          to: [admin.email],
          subject: "⏰ Weekly Payout Reminder - Action Required",
          html: weeklyPayoutReminderHtml({
            adminName: admin.name,
            totalPending: pendingPayouts.length,
            totalAmount,
            sellerCount,
            deliveryPartnerCount,
            payoutsUrl,
          }),
        });

        console.log(`✅ Sent payout reminder to ${admin.email}`);
      } catch (error) {
        console.error(`❌ Failed to send reminder to ${admin.email}:`, error);
      }
    }

    console.log("✅ Weekly payout reminder process completed");
  } catch (error) {
    console.error("❌ Error in weekly payout reminder process:", error);
    throw error;
  }
}

// Run the script
sendWeeklyPayoutReminder()
  .then(() => {
    console.log("Script finished successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
  });
