# Fluuz Payment Integration Guide

## Overview
Fluuz has been integrated as a bank transfer payment method for wholesale orders. Customers receive an invoice with bank details and pay via bank transfer.

## What's Been Implemented

### 1. Database Schema Updates ✅
- Added `FLUUZ` and `CASH_ON_DELIVERY` to `PaymentMethod` enum
- Added new order statuses: `PENDING_PAYMENT`, `PAID`, `PROCESSING`, `REFUNDED`
- Added invoice fields to Order model:
  - `invoiceNumber` (unique)
  - `invoiceUrl`
  - `paymentDeadline`

### 2. Configuration Files ✅
- **`lib/fluuz-config.ts`**: Fluuz business and bank account configuration
- **`lib/invoice-service.ts`**: Invoice generation and management service
- **`lib/emailTemplates.ts`**: Added Fluuz invoice email template

### 3. API Endpoints ✅
- **`POST /api/orders/[orderId]/fluuz-invoice`**: Generate and send invoice
- **`GET /api/orders/[orderId]/fluuz-invoice`**: Retrieve invoice details
- **`POST /api/admin/orders/[orderId]/confirm-payment`**: Admin manual payment confirmation

## Environment Variables to Add

Add these to your `.env` file with your live Fluuz credentials:

```env
# Fluuz Business Information
FLUUZ_BUSINESS_NAME="Venda Sales Limited"
FLUUZ_BUSINESS_ADDRESS="Blessed House, Thika Road, Opposite Garden City Mall, Nairobi, Kenya"

# Fluuz EUR Account
FLUUZ_EUR_IBAN="your-eur-iban-here"
FLUUZ_EUR_SWIFT_BIC="your-eur-swift-bic-here"

# Fluuz USD Account
FLUUZ_USD_IBAN="your-usd-iban-here"
FLUUZ_USD_SWIFT_BIC="your-usd-swift-bic-here"

# Fluuz KES Account (if available)
FLUUZ_KES_IBAN="your-kes-iban-here"
FLUUZ_KES_SWIFT_BIC="your-kes-swift-bic-here"

# Payment Settings
FLUUZ_PAYMENT_DEADLINE_HOURS=48  # Default: 48 hours
```

## How It Works

### Order Flow

1. **Customer selects Fluuz payment** at checkout
2. **Order created** with status `PENDING_PAYMENT`
3. **Invoice generated** with unique invoice number (e.g., `INV-202601-1738334567890-123`)
4. **Email sent** to customer with:
   - Invoice attached (HTML format)
   - Bank transfer details
   - Payment reference (invoice number)
   - Payment deadline
5. **Customer pays** via bank transfer including reference number
6. **Admin confirms payment** manually via admin panel
7. **Order status updated** to `PAID` → `PROCESSING` → `COMPLETED`

### Invoice Details

Each invoice includes:
- Business name and address
- Invoice number and date
- Customer information
- Order items with quantities and prices
- Subtotal, transport cost, and total
- Fluuz bank details (IBAN, SWIFT/BIC)
- Payment reference (critical for matching payments)
- Payment deadline

## Next Steps to Complete Integration

### 1. Update Checkout Flow
You need to add Fluuz as a payment option in your checkout component:

```typescript
// In your checkout component
const paymentMethods = [
  { id: 'MPESA', name: 'M-PESA', icon: '📱' },
  { id: 'FLUUZ', name: 'Bank Transfer (Fluuz)', icon: '🏦' },
  { id: 'CASH_ON_DELIVERY', name: 'Cash on Delivery', icon: '💵' },
];
```

### 2. Handle Fluuz Order Creation
When customer selects Fluuz and completes checkout:

```typescript
// After order creation
if (paymentMethod === 'FLUUZ') {
  // Call invoice generation API
  const response = await fetch(`/api/orders/${orderId}/fluuz-invoice`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currency: 'KES' }), // or EUR, USD
  });
  
  const data = await response.json();
  // Show success message with invoice number
  // Redirect to order confirmation page
}
```

### 3. Create Admin Payment Confirmation UI
Add a button in the admin orders page to confirm payments:

```typescript
// In admin order details page
async function confirmPayment(orderId: string) {
  const paymentRef = prompt('Enter payment reference from bank:');
  const notes = prompt('Additional notes (optional):');
  
  const response = await fetch(`/api/admin/orders/${orderId}/confirm-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentReference: paymentRef, notes }),
  });
  
  if (response.ok) {
    alert('Payment confirmed!');
    // Refresh order details
  }
}
```

### 4. Add Order Status Badges
Update your order status display to show new statuses:

```typescript
const statusColors = {
  PENDING: 'yellow',
  PENDING_PAYMENT: 'orange',
  PAID: 'green',
  PROCESSING: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
  REFUNDED: 'purple',
};
```

### 5. Customer Order Tracking
Show invoice details on customer order page:

```typescript
// If order has invoice
if (order.invoiceNumber) {
  return (
    <div className="invoice-info">
      <h3>Payment Instructions</h3>
      <p>Invoice: {order.invoiceNumber}</p>
      <p>Payment Deadline: {order.paymentDeadline}</p>
      <p>Status: {order.status}</p>
      <button onClick={() => downloadInvoice(order.id)}>
        Download Invoice
      </button>
    </div>
  );
}
```

## Payment Confirmation Process

### Manual Confirmation (Current Implementation)
1. Admin checks Fluuz dashboard daily
2. For each incoming payment:
   - Note the reference number
   - Note the amount
   - Match to order by invoice number
3. In admin panel:
   - Find order by invoice number
   - Click "Confirm Payment"
   - Enter payment reference
   - Add any notes
4. System updates order to PAID
5. Order proceeds to fulfillment

### Future: Semi-Automated (Optional)
If Fluuz provides transaction exports or API:
1. Daily cron job downloads transactions
2. Auto-match by reference + amount
3. Auto-update order status
4. Send confirmation emails

## Currency Support

Fluuz supports multiple currencies. Configure IBANs for each:
- **EUR**: European customers
- **USD**: International customers
- **KES**: Local Kenyan customers (if available)

The system will use the appropriate IBAN based on the currency selected at checkout.

## Important Notes

⚠️ **Reference Number is Critical**
- Customers MUST include the invoice number as payment reference
- Without it, payments cannot be matched to orders
- This is emphasized in the invoice and email

⚠️ **Payment Deadline**
- Default: 48 hours from invoice generation
- Configurable via `FLUUZ_PAYMENT_DEADLINE_HOURS`
- Orders not paid by deadline should be cancelled

⚠️ **Email Delivery**
- Invoices are sent via Resend
- Ensure `EMAIL_FROM` is configured
- Invoice attached as HTML file

## Testing Checklist

Before going live:
- [ ] Add Fluuz credentials to `.env`
- [ ] Test invoice generation
- [ ] Test email delivery
- [ ] Verify bank details in invoice
- [ ] Test admin payment confirmation
- [ ] Test order status transitions
- [ ] Test with all supported currencies
- [ ] Verify invoice number uniqueness
- [ ] Test payment deadline enforcement

## Support & Troubleshooting

### Invoice not generating?
- Check Fluuz credentials in `.env`
- Verify order exists and has items
- Check server logs for errors

### Email not sending?
- Verify `EMAIL_FROM` in `.env`
- Check Resend API key
- Check spam folder

### Payment not confirming?
- Verify admin is authenticated
- Check order status is `PENDING_PAYMENT`
- Verify payment reference matches

## Files Created/Modified

**New Files:**
- `lib/fluuz-config.ts`
- `lib/invoice-service.ts`
- `app/api/orders/[orderId]/fluuz-invoice/route.ts`
- `app/api/admin/orders/[orderId]/confirm-payment/route.ts`

**Modified Files:**
- `prisma/schema.prisma` (added fields and enums)
- `lib/emailTemplates.ts` (added Fluuz invoice template)

## Next Deployment Steps

1. **Restart development server** to regenerate Prisma client:
   ```bash
   npm run dev
   ```

2. **Add environment variables** to production (Vercel):
   - Go to Vercel dashboard
   - Settings → Environment Variables
   - Add all `FLUUZ_*` variables

3. **Test in development** before deploying

4. **Deploy to production** when ready

5. **Monitor first transactions** closely to ensure smooth operation
