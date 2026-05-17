/**
 * Automated Email Service for Vendachain
 * Provides functions to send all types of automated emails via Resend
 */

import { resend } from "./resend";
import {
  abandonedCartHtml,
  reEngagementHtml,
  productRecommendationsHtml,
  newsletterHtml,
  promotionalOfferHtml,
  newProductLaunchHtml,
  birthdayEmailHtml,
  loginAlertHtml,
  paymentConfirmationHtml,
  paymentFailedHtml,
  subscriptionRenewalHtml,
  accountExpirationWarningHtml,
  invoiceReminderHtml,
  orderConfirmationHtml,
  orderStatusUpdateHtml,
  verifyEmailHtml,
  signupWelcomeHtml,
  passwordResetHtml,
  sellerApprovalHtml,
  deliveryPersonApprovalHtml,
  deliveryAssignmentHtml,
} from "./emailTemplates";
import {
  topRatedProductsEmailHtml,
  promotionalOfferWithRatingsHtml,
} from "./email-templates-with-ratings";

const EMAIL_FROM = process.env.EMAIL_FROM || "Venda Shop Kenya <noreply@vendachain.com>";

// ============================================
// BEHAVIORAL EMAILS
// ============================================

export async function sendAbandonedCartEmail(data: {
  to: string;
  customerName: string;
  items: Array<{ name: string; price: number; image?: string }>;
  cartUrl: string;
  totalValue: number;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "🛒 You left items in your cart - Complete your purchase!",
    html: abandonedCartHtml({
      customerName: data.customerName,
      items: data.items,
      cartUrl: data.cartUrl,
      totalValue: data.totalValue,
    }),
  });
}

export async function sendReEngagementEmail(data: {
  to: string;
  name: string;
  lastVisit: string;
  recommendedProducts?: Array<{ name: string; price: number; image?: string; url: string }>;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "We miss you! Come back and see what's new 💙",
    html: reEngagementHtml({
      name: data.name,
      lastVisit: data.lastVisit,
      recommendedProducts: data.recommendedProducts,
    }),
  });
}

export async function sendProductRecommendationsEmail(data: {
  to: string;
  customerName: string;
  products: Array<{ name: string; price: number; image?: string; url: string; description?: string }>;
  reason: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "✨ Products we think you'll love",
    html: productRecommendationsHtml({
      customerName: data.customerName,
      products: data.products,
      reason: data.reason,
    }),
  });
}

// ============================================
// MARKETING EMAILS
// ============================================

export async function sendNewsletterEmail(data: {
  to: string | string[];
  title: string;
  sections: Array<{ heading: string; content: string; image?: string }>;
  ctaText?: string;
  ctaUrl?: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: Array.isArray(data.to) ? data.to : [data.to],
    subject: data.title,
    html: newsletterHtml({
      title: data.title,
      sections: data.sections,
      ctaText: data.ctaText,
      ctaUrl: data.ctaUrl,
    }),
  });
}

export async function sendPromotionalOfferEmail(data: {
  to: string | string[];
  title: string;
  description: string;
  discountPercentage?: number;
  promoCode?: string;
  expiryDate: string;
  ctaText: string;
  ctaUrl: string;
  image?: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: Array.isArray(data.to) ? data.to : [data.to],
    subject: `${data.discountPercentage ? `${data.discountPercentage}% OFF - ` : ''}${data.title}`,
    html: promotionalOfferHtml(data),
  });
}

export async function sendNewProductLaunchEmail(data: {
  to: string | string[];
  productName: string;
  description: string;
  price: number;
  features: string[];
  image?: string;
  productUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: Array.isArray(data.to) ? data.to : [data.to],
    subject: `🎉 New Arrival: ${data.productName}`,
    html: newProductLaunchHtml(data),
  });
}

export async function sendBirthdayEmail(data: {
  to: string;
  name: string;
  discountCode?: string;
  discountPercentage?: number;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `🎂 Happy Birthday, ${data.name}!`,
    html: birthdayEmailHtml({
      name: data.name,
      discountCode: data.discountCode,
      discountPercentage: data.discountPercentage,
    }),
  });
}

// ============================================
// TRANSACTIONAL EMAILS
// ============================================

export async function sendLoginAlertEmail(data: {
  to: string;
  name: string;
  device: string;
  location: string;
  ipAddress: string;
  timestamp: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "🔐 New login detected on your account",
    html: loginAlertHtml(data),
  });
}

export async function sendPaymentConfirmationEmail(data: {
  to: string;
  customerName: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  orderId: string;
  timestamp: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `✓ Payment Successful - Order #${data.orderId}`,
    html: paymentConfirmationHtml(data),
  });
}

export async function sendPaymentFailedEmail(data: {
  to: string;
  customerName: string;
  amount: number;
  orderId: string;
  reason: string;
  retryUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `⚠️ Payment Failed - Order #${data.orderId}`,
    html: paymentFailedHtml(data),
  });
}

export async function sendOrderConfirmationEmail(data: {
  to: string;
  orderId: string;
  customerName: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  subtotal: number;
  transportCost: number;
  total: number;
  deliveryAddress: string;
  deliveryPhone: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `🎉 Order Confirmed - #${data.orderId}`,
    html: orderConfirmationHtml(data),
  });
}

export async function sendOrderStatusUpdateEmail(data: {
  to: string;
  orderId: string;
  customerName: string;
  status: string;
  title: string;
  description: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `${data.title} - Order #${data.orderId}`,
    html: orderStatusUpdateHtml(data),
  });
}

export async function sendVerificationEmail(data: {
  to: string;
  verifyUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "Confirm your email address",
    html: verifyEmailHtml(data.verifyUrl),
  });
}

export async function sendWelcomeEmail(data: {
  to: string;
  name?: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "Welcome to Vendachain! 🎉",
    html: signupWelcomeHtml(data.name),
  });
}

export async function sendPasswordResetEmail(data: {
  to: string;
  resetUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "Reset your Vendachain password",
    html: passwordResetHtml(data.resetUrl),
  });
}

export async function sendSellerApprovalEmail(data: {
  to: string;
  name: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "🎉 Your seller account has been approved!",
    html: sellerApprovalHtml({ name: data.name, email: data.to }),
  });
}

export async function sendDeliveryPersonApprovalEmail(data: {
  to: string;
  name: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: "🚚 Welcome to the Vendachain delivery team!",
    html: deliveryPersonApprovalHtml({ name: data.name, email: data.to }),
  });
}

export async function sendDeliveryAssignmentEmail(data: {
  to: string;
  deliveryPersonName: string;
  orderId: string;
  customerName: string;
  deliveryAddress: string;
  deliveryPhone: string;
  itemCount: number;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `📦 New Delivery Assignment - Order #${data.orderId}`,
    html: deliveryAssignmentHtml(data),
  });
}

// ============================================
// OPERATIONAL EMAILS
// ============================================

export async function sendSubscriptionRenewalEmail(data: {
  to: string;
  customerName: string;
  planName: string;
  renewalDate: string;
  amount: number;
  paymentMethod: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `Subscription Renewal Reminder - ${data.planName}`,
    html: subscriptionRenewalHtml(data),
  });
}

export async function sendAccountExpirationWarningEmail(data: {
  to: string;
  name: string;
  expiryDate: string;
  daysRemaining: number;
  renewUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: `⚠️ Your account expires in ${data.daysRemaining} day(s)`,
    html: accountExpirationWarningHtml(data),
  });
}

export async function sendInvoiceReminderEmail(data: {
  to: string;
  customerName: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  daysOverdue?: number;
  paymentUrl: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: [data.to],
    subject: data.daysOverdue 
      ? `⚠️ Invoice ${data.invoiceNumber} is ${data.daysOverdue} day(s) overdue`
      : `Invoice Reminder - ${data.invoiceNumber}`,
    html: invoiceReminderHtml(data),
  });
}

// ============================================
// BATCH EMAIL FUNCTIONS
// ============================================

/**
 * Send promotional email to multiple recipients
 * Resend allows up to 50 recipients per email
 */
export async function sendBulkPromotionalEmail(data: {
  recipients: string[];
  title: string;
  description: string;
  discountPercentage?: number;
  promoCode?: string;
  expiryDate: string;
  ctaText: string;
  ctaUrl: string;
  image?: string;
}) {
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < data.recipients.length; i += batchSize) {
    batches.push(data.recipients.slice(i, i + batchSize));
  }

  for (const batch of batches) {
    await sendPromotionalOfferEmail({
      to: batch,
      title: data.title,
      description: data.description,
      discountPercentage: data.discountPercentage,
      promoCode: data.promoCode,
      expiryDate: data.expiryDate,
      ctaText: data.ctaText,
      ctaUrl: data.ctaUrl,
      image: data.image,
    });
  }
}

/**
 * Send newsletter to multiple recipients
 */
export async function sendBulkNewsletter(data: {
  recipients: string[];
  title: string;
  sections: Array<{ heading: string; content: string; image?: string }>;
  ctaText?: string;
  ctaUrl?: string;
}) {
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < data.recipients.length; i += batchSize) {
    batches.push(data.recipients.slice(i, i + batchSize));
  }

  for (const batch of batches) {
    await sendNewsletterEmail({
      to: batch,
      title: data.title,
      sections: data.sections,
      ctaText: data.ctaText,
      ctaUrl: data.ctaUrl,
    });
  }
}

// ============================================
// RATING-BASED PROMOTIONAL EMAILS
// ============================================

/**
 * Send email featuring top-rated products
 */
export async function sendTopRatedProductsEmail(data: {
  to: string | string[];
  title: string;
  description: string;
  products: Array<{
    id: string;
    name: string;
    price: number;
    image?: string;
    url: string;
    avgRating: number;
    reviewCount: number;
  }>;
  ctaText?: string;
  ctaUrl?: string;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: Array.isArray(data.to) ? data.to : [data.to],
    subject: `⭐ ${data.title}`,
    html: topRatedProductsEmailHtml(data),
  });
}

/**
 * Send promotional offer with featured top-rated products
 */
export async function sendPromotionalOfferWithRatings(data: {
  to: string | string[];
  title: string;
  description: string;
  discountPercentage?: number;
  promoCode?: string;
  expiryDate: string;
  ctaText: string;
  ctaUrl: string;
  image?: string;
  featuredProducts?: Array<{
    id: string;
    name: string;
    price: number;
    image?: string;
    url: string;
    avgRating: number;
    reviewCount: number;
  }>;
}) {
  await resend.emails.send({
    from: EMAIL_FROM,
    to: Array.isArray(data.to) ? data.to : [data.to],
    subject: `${data.discountPercentage ? `${data.discountPercentage}% OFF - ` : ''}${data.title}`,
    html: promotionalOfferWithRatingsHtml(data),
  });
}

/**
 * Send bulk top-rated products email
 */
export async function sendBulkTopRatedProductsEmail(data: {
  recipients: string[];
  title: string;
  description: string;
  products: Array<{
    id: string;
    name: string;
    price: number;
    image?: string;
    url: string;
    avgRating: number;
    reviewCount: number;
  }>;
  ctaText?: string;
  ctaUrl?: string;
}) {
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < data.recipients.length; i += batchSize) {
    batches.push(data.recipients.slice(i, i + batchSize));
  }

  for (const batch of batches) {
    await sendTopRatedProductsEmail({
      to: batch,
      title: data.title,
      description: data.description,
      products: data.products,
      ctaText: data.ctaText,
      ctaUrl: data.ctaUrl,
    });
  }
}
