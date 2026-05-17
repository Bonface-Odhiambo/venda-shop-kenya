# Custom Email Setup for Venda Shop

## Overview
This guide will help you set up your custom email (e.g., `support@vendashop.co.ke`) for customer communication, order notifications, and business correspondence.

## Prerequisites
- Custom domain email (e.g., from your hosting provider, Google Workspace, or Microsoft 365)
- SMTP credentials from your email provider

## Step 1: Get Your Email SMTP Credentials

### Option A: Google Workspace (Recommended)
1. Go to Google Workspace Admin Console
2. Navigate to Apps → Google Workspace → Gmail → Advanced settings
3. Enable "Allow per-user outbound gateways"
4. Get your SMTP settings:
   - **SMTP Server**: `smtp.gmail.com`
   - **Port**: `587` (TLS) or `465` (SSL)
   - **Username**: Your full email (e.g., `support@vendashop.co.ke`)
   - **Password**: Your email password or App Password

### Option B: Microsoft 365
- **SMTP Server**: `smtp.office365.com`
- **Port**: `587`
- **Username**: Your full email
- **Password**: Your email password

### Option C: cPanel/Hosting Provider
1. Login to your hosting cPanel
2. Go to Email Accounts
3. Find your email and click "Connect Devices"
4. Get SMTP settings (usually `mail.yourdomain.com`)

## Step 2: Install Email Package

We'll use Resend (modern email API) or Nodemailer (traditional SMTP):

### Option A: Resend (Recommended - Modern & Reliable)

```bash
pnpm add resend
```

**Get API Key:**
1. Sign up at https://resend.com
2. Add and verify your domain
3. Get your API key

**Add to `.env`:**
```env
# Email Configuration
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=support@vendashop.co.ke
EMAIL_FROM_NAME=Venda Shop
```

### Option B: Nodemailer (Traditional SMTP)

```bash
pnpm add nodemailer
pnpm add -D @types/nodemailer
```

**Add to `.env`:**
```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=support@vendashop.co.ke
SMTP_PASSWORD=your_app_password
EMAIL_FROM=support@vendashop.co.ke
EMAIL_FROM_NAME=Venda Shop
```

## Step 3: Create Email Service

Create `lib/email.ts`:

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: EmailOptions) {
  try {
    const { data, error } = await resend.emails.send({
      from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''), // Strip HTML for text version
    });

    if (error) {
      console.error('Email sending failed:', error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log('Email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
}

// Email Templates
export const emailTemplates = {
  orderConfirmation: (orderDetails: {
    orderId: string;
    customerName: string;
    items: string;
    total: string;
    deliveryAddress: string;
  }) => ({
    subject: `Order Confirmation - ${orderDetails.orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #00D084; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .button { background: #00D084; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Confirmed!</h1>
            </div>
            <div class="content">
              <h2>Hi ${orderDetails.customerName},</h2>
              <p>Thank you for your order! We've received your order and it's being processed.</p>
              
              <h3>Order Details:</h3>
              <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
              <p><strong>Items:</strong><br>${orderDetails.items}</p>
              <p><strong>Total:</strong> KES ${orderDetails.total}</p>
              <p><strong>Delivery Address:</strong><br>${orderDetails.deliveryAddress}</p>
              
              <p style="margin-top: 30px;">
                <a href="https://vendashop.co.ke/orders/${orderDetails.orderId}" class="button">Track Your Order</a>
              </p>
            </div>
            <div class="footer">
              <p>Venda Shop - Wholesale Products with Unbeatable Discounts</p>
              <p>Need help? Contact us at support@vendashop.co.ke</p>
            </div>
          </div>
        </body>
      </html>
    `,
  }),

  sellerApproval: (sellerDetails: { name: string; email: string }) => ({
    subject: 'Your Seller Account Has Been Approved!',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #00D084;">Congratulations ${sellerDetails.name}!</h2>
            <p>Your seller account has been approved. You can now start listing products on Venda Shop.</p>
            <p><a href="https://vendashop.co.ke/seller" style="background: #00D084; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Go to Seller Dashboard</a></p>
            <p>If you have any questions, feel free to reach out to us.</p>
            <p>Best regards,<br>Venda Shop Team</p>
          </div>
        </body>
      </html>
    `,
  }),

  dealRequestReceived: (dealDetails: { customerName: string; message: string }) => ({
    subject: 'New Deal Request Received',
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #00D084;">Deal Request from ${dealDetails.customerName}</h2>
            <p><strong>Message:</strong></p>
            <p style="background: #f5f5f5; padding: 15px; border-left: 4px solid #00D084;">${dealDetails.message}</p>
            <p>We'll review your request and get back to you within 24-48 hours.</p>
            <p>Best regards,<br>Venda Shop Team</p>
          </div>
        </body>
      </html>
    `,
  }),
};
```

## Step 4: Update Environment Variables

Add to your `env.ts`:

```typescript
// Add to the server object
EMAIL_FROM: z.string().email(),
EMAIL_FROM_NAME: z.string().default("Venda Shop"),
RESEND_API_KEY: z.string().min(1),
```

## Step 5: Integrate Email Notifications

### Order Confirmation Email

Update `app/api/mpesa/callback/route.ts`:

```typescript
import { sendEmail, emailTemplates } from '@/lib/email';

// After order is created successfully
await sendEmail({
  to: order.user.email,
  ...emailTemplates.orderConfirmation({
    orderId: order.id,
    customerName: order.user.name || 'Customer',
    items: order.items.map(item => `${item.quantity}x ${item.product.name}`).join('<br>'),
    total: order.totalAmount.toLocaleString(),
    deliveryAddress: order.deliveryAddress,
  }),
});
```

### Seller Approval Email

Update `app/api/admin/sellers/status/route.ts`:

```typescript
import { sendEmail, emailTemplates } from '@/lib/email';

// After seller is approved
if (status === 'APPROVED') {
  await sendEmail({
    to: seller.email,
    ...emailTemplates.sellerApproval({
      name: seller.name || 'Seller',
      email: seller.email,
    }),
  });
}
```

### Deal Request Confirmation

Update `app/api/deal-requests/route.ts`:

```typescript
import { sendEmail, emailTemplates } from '@/lib/email';

// After deal request is created
await sendEmail({
  to: session.user.email,
  ...emailTemplates.dealRequestReceived({
    customerName: session.user.name || 'Customer',
    message: dealRequest.message,
  }),
});

// Notify admin
await sendEmail({
  to: 'admin@vendashop.co.ke',
  subject: 'New Deal Request',
  html: `<p>New deal request from ${session.user.email}</p><p>${dealRequest.message}</p>`,
});
```

## Step 6: Test Email Sending

Create a test script `scripts/test-email.ts`:

```typescript
import { sendEmail } from '../lib/email';

async function testEmail() {
  try {
    await sendEmail({
      to: 'your-test-email@example.com',
      subject: 'Test Email from Venda Shop',
      html: '<h1>Hello!</h1><p>This is a test email.</p>',
    });
    console.log('✅ Email sent successfully!');
  } catch (error) {
    console.error('❌ Email failed:', error);
  }
}

testEmail();
```

Run: `npx tsx scripts/test-email.ts`

## Email Use Cases

1. **Order Confirmations** - When customer places order
2. **Payment Confirmations** - When M-Pesa payment succeeds
3. **Order Status Updates** - When order is shipped/delivered
4. **Seller Approvals** - When admin approves seller account
5. **Deal Requests** - Confirmation to customer & notification to admin
6. **Password Resets** - For account security
7. **Welcome Emails** - When new user signs up
8. **Delivery Updates** - When delivery person is assigned

## Best Practices

1. **Use Professional Email Address**: `support@vendashop.co.ke`, not Gmail
2. **Set Up SPF/DKIM/DMARC**: Prevents emails from going to spam
3. **Use Email Templates**: Consistent branding
4. **Track Email Delivery**: Monitor open rates and bounces
5. **Unsubscribe Links**: For marketing emails (required by law)
6. **Mobile-Responsive**: Test emails on mobile devices

## Troubleshooting

### Emails Going to Spam
- Verify your domain with email provider
- Set up SPF, DKIM, and DMARC records
- Don't use spam trigger words
- Include unsubscribe link

### SMTP Authentication Failed
- Check username/password
- Enable "Less secure app access" (Gmail)
- Use App Password instead of regular password

### Emails Not Sending
- Check SMTP credentials in `.env`
- Verify firewall allows outbound SMTP
- Check email provider rate limits

## Production Checklist

- [ ] Custom domain email set up
- [ ] SMTP credentials added to production `.env`
- [ ] SPF/DKIM/DMARC records configured
- [ ] Email templates tested
- [ ] Order confirmation emails working
- [ ] Seller notification emails working
- [ ] Deal request emails working
- [ ] Error handling implemented
- [ ] Email logging set up

---

**Need Help?**
- Resend Docs: https://resend.com/docs
- Nodemailer Docs: https://nodemailer.com
