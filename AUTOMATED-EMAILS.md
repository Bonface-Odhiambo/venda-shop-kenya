# Automated Email System Documentation

This document provides comprehensive documentation for the automated email system implemented in Vendachain using Resend.

## Table of Contents

1. [Overview](#overview)
2. [Email Categories](#email-categories)
3. [Usage Examples](#usage-examples)
4. [Email Templates](#email-templates)
5. [Best Practices](#best-practices)
6. [Scheduling & Automation](#scheduling--automation)

## Overview

The Vendachain automated email system provides beautiful, professionally-designed HTML email templates for all types of customer communications. All emails are sent via Resend and are optimized for deliverability and engagement.

### Key Features

- ✅ Beautiful, responsive HTML templates
- ✅ Consistent branding across all emails
- ✅ Type-safe email functions with TypeScript
- ✅ Batch sending support for marketing campaigns
- ✅ Comprehensive email categories (Transactional, Behavioral, Marketing, Operational)

### Files

- `lib/emailTemplates.ts` - All HTML email templates
- `lib/email-automation.ts` - Email sending functions
- `lib/resend.ts` - Resend client configuration

## Email Categories

### 1. Transactional Emails

Triggered by user actions - these are critical for user experience.

| Email Type | Function | Trigger |
|------------|----------|---------|
| Email Verification | `sendVerificationEmail()` | User signs up |
| Welcome Email | `sendWelcomeEmail()` | Email verified |
| Password Reset | `sendPasswordResetEmail()` | User requests password reset |
| Order Confirmation | `sendOrderConfirmationEmail()` | Order placed |
| Order Status Update | `sendOrderStatusUpdateEmail()` | Order status changes |
| Payment Confirmation | `sendPaymentConfirmationEmail()` | Payment successful |
| Payment Failed | `sendPaymentFailedEmail()` | Payment fails |
| Login Alert | `sendLoginAlertEmail()` | Login from new device |
| Seller Approval | `sendSellerApprovalEmail()` | Seller application approved |
| Delivery Person Approval | `sendDeliveryPersonApprovalEmail()` | Delivery partner approved |
| Delivery Assignment | `sendDeliveryAssignmentEmail()` | Order assigned to delivery person |

### 2. Behavioral Emails

Based on user activity - designed to increase engagement and conversions.

| Email Type | Function | Trigger |
|------------|----------|---------|
| Abandoned Cart | `sendAbandonedCartEmail()` | User leaves items in cart for 24h |
| Re-engagement | `sendReEngagementEmail()` | User inactive for 30+ days |
| Product Recommendations | `sendProductRecommendationsEmail()` | Based on browsing/purchase history |

### 3. Marketing Emails

Scheduled campaigns to promote products and engage customers.

| Email Type | Function | Use Case |
|------------|----------|----------|
| Newsletter | `sendNewsletterEmail()` | Weekly/monthly updates |
| Promotional Offer | `sendPromotionalOfferEmail()` | Sales, discounts, special offers |
| New Product Launch | `sendNewProductLaunchEmail()` | Announce new products |
| Birthday Email | `sendBirthdayEmail()` | Customer birthdays with discount |

### 4. Operational Emails

System-generated notifications for account management.

| Email Type | Function | Trigger |
|------------|----------|---------|
| Subscription Renewal | `sendSubscriptionRenewalEmail()` | 7 days before renewal |
| Account Expiration Warning | `sendAccountExpirationWarningEmail()` | Account expiring soon |
| Invoice Reminder | `sendInvoiceReminderEmail()` | Invoice due/overdue |

## Usage Examples

### Transactional Emails

#### Order Confirmation

```typescript
import { sendOrderConfirmationEmail } from "@/lib/email-automation";

await sendOrderConfirmationEmail({
  to: "customer@example.com",
  orderId: "ORD-12345",
  customerName: "John Doe",
  items: [
    { name: "Product A", quantity: 2, price: 1500 },
    { name: "Product B", quantity: 1, price: 3000 }
  ],
  subtotal: 6000,
  transportCost: 500,
  total: 6500,
  deliveryAddress: "123 Main St, Nairobi",
  deliveryPhone: "+254712345678"
});
```

#### Payment Confirmation

```typescript
import { sendPaymentConfirmationEmail } from "@/lib/email-automation";

await sendPaymentConfirmationEmail({
  to: "customer@example.com",
  customerName: "John Doe",
  amount: 6500,
  paymentMethod: "M-Pesa",
  transactionId: "TXN123456789",
  orderId: "ORD-12345",
  timestamp: new Date().toLocaleString()
});
```

#### Login Alert

```typescript
import { sendLoginAlertEmail } from "@/lib/email-automation";

await sendLoginAlertEmail({
  to: "user@example.com",
  name: "John Doe",
  device: "Chrome on Windows",
  location: "Nairobi, Kenya",
  ipAddress: "197.248.x.x",
  timestamp: new Date().toLocaleString()
});
```

### Behavioral Emails

#### Abandoned Cart

```typescript
import { sendAbandonedCartEmail } from "@/lib/email-automation";

await sendAbandonedCartEmail({
  to: "customer@example.com",
  customerName: "John Doe",
  items: [
    { 
      name: "Wireless Headphones", 
      price: 3500,
      image: "https://example.com/headphones.jpg"
    },
    { 
      name: "Phone Case", 
      price: 800,
      image: "https://example.com/case.jpg"
    }
  ],
  cartUrl: "https://vendachain.com/cart",
  totalValue: 4300
});
```

#### Re-engagement

```typescript
import { sendReEngagementEmail } from "@/lib/email-automation";

await sendReEngagementEmail({
  to: "customer@example.com",
  name: "John Doe",
  lastVisit: "2 months ago",
  recommendedProducts: [
    {
      name: "New Arrival Product",
      price: 2500,
      image: "https://example.com/product.jpg",
      url: "https://vendachain.com/products/123"
    }
  ]
});
```

#### Product Recommendations

```typescript
import { sendProductRecommendationsEmail } from "@/lib/email-automation";

await sendProductRecommendationsEmail({
  to: "customer@example.com",
  customerName: "John Doe",
  products: [
    {
      name: "Smart Watch",
      price: 8500,
      description: "Track your fitness goals",
      image: "https://example.com/watch.jpg",
      url: "https://vendachain.com/products/456"
    }
  ],
  reason: "Based on your recent purchase of fitness equipment, we think you'll love these products!"
});
```

### Marketing Emails

#### Promotional Offer

```typescript
import { sendPromotionalOfferEmail } from "@/lib/email-automation";

await sendPromotionalOfferEmail({
  to: ["customer1@example.com", "customer2@example.com"],
  title: "Flash Sale - 50% Off Electronics!",
  description: "Get incredible discounts on all electronics for the next 48 hours only!",
  discountPercentage: 50,
  promoCode: "FLASH50",
  expiryDate: "December 31, 2024",
  ctaText: "Shop Now",
  ctaUrl: "https://vendachain.com/sale",
  image: "https://example.com/sale-banner.jpg"
});
```

#### Newsletter

```typescript
import { sendNewsletterEmail } from "@/lib/email-automation";

await sendNewsletterEmail({
  to: ["subscriber1@example.com", "subscriber2@example.com"],
  title: "Vendachain Monthly Newsletter - December 2024",
  sections: [
    {
      heading: "New Products This Month",
      content: "We've added over 100 new products across all categories. Check out our latest arrivals!",
      image: "https://example.com/new-products.jpg"
    },
    {
      heading: "Seller Spotlight",
      content: "Meet our top-rated seller of the month and discover their amazing products.",
      image: "https://example.com/seller-spotlight.jpg"
    }
  ],
  ctaText: "Browse New Arrivals",
  ctaUrl: "https://vendachain.com/new"
});
```

#### Birthday Email

```typescript
import { sendBirthdayEmail } from "@/lib/email-automation";

await sendBirthdayEmail({
  to: "customer@example.com",
  name: "John Doe",
  discountCode: "BDAY20",
  discountPercentage: 20
});
```

#### New Product Launch

```typescript
import { sendNewProductLaunchEmail } from "@/lib/email-automation";

await sendNewProductLaunchEmail({
  to: ["customer1@example.com", "customer2@example.com"],
  productName: "Ultra HD Smart TV 55\"",
  description: "Experience stunning picture quality with our latest smart TV featuring 4K resolution and AI upscaling.",
  price: 45000,
  features: [
    "4K Ultra HD Resolution",
    "Smart TV with Netflix, YouTube",
    "Voice Control",
    "3 HDMI Ports",
    "2 Year Warranty"
  ],
  image: "https://example.com/smart-tv.jpg",
  productUrl: "https://vendachain.com/products/smart-tv"
});
```

### Operational Emails

#### Subscription Renewal Reminder

```typescript
import { sendSubscriptionRenewalEmail } from "@/lib/email-automation";

await sendSubscriptionRenewalEmail({
  to: "customer@example.com",
  customerName: "John Doe",
  planName: "Premium Seller Plan",
  renewalDate: "January 1, 2025",
  amount: 2500,
  paymentMethod: "M-Pesa ending in 5678"
});
```

#### Invoice Reminder

```typescript
import { sendInvoiceReminderEmail } from "@/lib/email-automation";

await sendInvoiceReminderEmail({
  to: "customer@example.com",
  customerName: "John Doe",
  invoiceNumber: "INV-2024-001",
  amount: 5000,
  dueDate: "December 31, 2024",
  daysOverdue: 3, // Optional - only for overdue invoices
  paymentUrl: "https://vendachain.com/invoices/pay/001"
});
```

### Bulk Emails

#### Send Promotional Email to Multiple Recipients

```typescript
import { sendBulkPromotionalEmail } from "@/lib/email-automation";

// Automatically batches recipients in groups of 50
await sendBulkPromotionalEmail({
  recipients: ["user1@example.com", "user2@example.com", /* ... up to thousands */],
  title: "Weekend Sale - Up to 70% Off!",
  description: "Don't miss our biggest sale of the year!",
  discountPercentage: 70,
  promoCode: "WEEKEND70",
  expiryDate: "December 15, 2024",
  ctaText: "Shop Sale",
  ctaUrl: "https://vendachain.com/sale"
});
```

## Email Templates

All email templates feature:

- **Responsive Design** - Works on all devices
- **Beautiful Gradients** - Eye-catching headers with brand colors
- **Clear CTAs** - Prominent call-to-action buttons
- **Professional Layout** - Clean, organized content structure
- **Brand Consistency** - Vendachain branding throughout

### Template Color Scheme

- **Primary Gradient**: `#667eea` to `#764ba2` (Purple)
- **Success**: `#28a745` (Green)
- **Warning**: `#ffc107` (Yellow)
- **Danger**: `#dc3545` (Red)
- **Promotional**: `#FF6B6B` to `#FF8E53` (Orange/Red)

## Best Practices

### 1. Timing

- **Abandoned Cart**: Send 24 hours after cart abandonment
- **Re-engagement**: Send after 30 days of inactivity
- **Birthday**: Send on the actual birthday
- **Invoice Reminders**: Send 3 days before due date, then on due date, then 3 days after
- **Subscription Renewal**: Send 7 days before renewal

### 2. Personalization

Always use the customer's name when available:

```typescript
await sendWelcomeEmail({
  to: "customer@example.com",
  name: "John" // Will display "Welcome, John!"
});
```

### 3. Segmentation

Segment your audience for better engagement:

```typescript
// Send different promotions to different segments
const buyerEmails = await getBuyerEmails();
const sellerEmails = await getSellerEmails();

await sendPromotionalOfferEmail({
  to: buyerEmails,
  title: "Buyer-Exclusive Sale",
  // ... buyer-specific offer
});

await sendPromotionalOfferEmail({
  to: sellerEmails,
  title: "Seller Tools Discount",
  // ... seller-specific offer
});
```

### 4. Testing

Always test emails before sending to large audiences:

```typescript
// Test with your own email first
await sendNewsletterEmail({
  to: "your-email@example.com",
  title: "TEST - Newsletter",
  sections: [/* ... */]
});
```

### 5. Unsubscribe Links

Marketing emails include an unsubscribe link in the footer. Make sure to implement the unsubscribe functionality.

## Scheduling & Automation

### Automated Triggers

You can set up automated email triggers in your application:

#### Example: Abandoned Cart Automation

```typescript
// In a scheduled job (e.g., cron job running every hour)
import { prisma } from "@/lib/prisma";
import { sendAbandonedCartEmail } from "@/lib/email-automation";

async function sendAbandonedCartEmails() {
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  const abandonedCarts = await prisma.cart.findMany({
    where: {
      updatedAt: {
        lte: twentyFourHoursAgo
      },
      items: {
        some: {} // Has items
      },
      abandonedEmailSent: false
    },
    include: {
      user: true,
      items: {
        include: {
          product: true
        }
      }
    }
  });

  for (const cart of abandonedCarts) {
    await sendAbandonedCartEmail({
      to: cart.user.email,
      customerName: cart.user.name,
      items: cart.items.map(item => ({
        name: item.product.name,
        price: item.product.price,
        image: item.product.images[0]
      })),
      cartUrl: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
      totalValue: cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    });

    // Mark as sent
    await prisma.cart.update({
      where: { id: cart.id },
      data: { abandonedEmailSent: true }
    });
  }
}
```

#### Example: Birthday Email Automation

```typescript
// Run daily at 9 AM
async function sendBirthdayEmails() {
  const today = new Date();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  const birthdayUsers = await prisma.user.findMany({
    where: {
      birthMonth: month,
      birthDay: day
    }
  });

  for (const user of birthdayUsers) {
    await sendBirthdayEmail({
      to: user.email,
      name: user.name,
      discountCode: `BDAY${user.id.slice(0, 6)}`,
      discountPercentage: 20
    });
  }
}
```

#### Example: Order Status Updates

```typescript
// In your order update handler
async function updateOrderStatus(orderId: string, newStatus: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
    include: { user: true }
  });

  const statusMessages = {
    ASSIGNED: {
      title: "Your order has been assigned to a delivery partner",
      description: "Your order is now with our delivery partner and will be picked up soon."
    },
    PICKED_UP: {
      title: "Your order has been picked up",
      description: "Your order is on its way to you!"
    },
    IN_TRANSIT: {
      title: "Your order is in transit",
      description: "Your order is currently being delivered to your location."
    },
    DELIVERED: {
      title: "Your order has been delivered",
      description: "Your order has been successfully delivered. Thank you for shopping with Vendachain!"
    }
  };

  const message = statusMessages[newStatus as keyof typeof statusMessages];
  
  if (message) {
    await sendOrderStatusUpdateEmail({
      to: order.user.email,
      orderId: order.id,
      customerName: order.user.name,
      status: newStatus,
      title: message.title,
      description: message.description
    });
  }
}
```

## Environment Variables

Make sure these are set in your `.env` file:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
EMAIL_FROM=Vendachain <noreply@vendachain.com>
NEXT_PUBLIC_APP_URL=https://vendachain.com
```

## Error Handling

Always wrap email sending in try-catch blocks:

```typescript
try {
  await sendOrderConfirmationEmail({
    to: user.email,
    // ... other data
  });
} catch (error) {
  console.error("Failed to send order confirmation email:", error);
  // Log to error tracking service (e.g., Sentry)
  // Don't fail the order creation if email fails
}
```

## Monitoring

Track email metrics in Resend dashboard:

- **Delivery Rate**: Percentage of emails successfully delivered
- **Open Rate**: Percentage of emails opened
- **Click Rate**: Percentage of links clicked
- **Bounce Rate**: Percentage of emails that bounced

## Support

For issues or questions about the email system:

1. Check Resend dashboard for delivery status
2. Verify environment variables are set correctly
3. Test with a single email before bulk sending
4. Review email templates for any missing data

---

**Last Updated**: December 2024  
**Maintained By**: Vendachain Development Team
