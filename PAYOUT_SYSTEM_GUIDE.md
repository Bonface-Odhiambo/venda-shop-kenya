# Weekly Payout System Guide

## Overview

The weekly payout system helps admin manage payments to sellers and delivery partners. Since Safaricom doesn't support automated B2B/B2C payments from paybill/till numbers, this system provides a structured way to track and process payouts manually.

## How It Works

### 1. Automatic Calculation
- The system automatically calculates earnings for sellers and delivery partners based on completed orders
- **Sellers**: Earn product price minus platform commission (default 7%)
- **Delivery Partners**: Earn the transport cost for each completed delivery

### 2. Weekly Payout Generation
- Admin clicks "Generate New Payouts" in the admin dashboard
- System creates payout records for the period since the last payout
- Each payout includes:
  - Recipient name and type (Seller/Delivery Partner)
  - Amount owed
  - M-Pesa payout method (Till or Paybill)
  - Account number
  - Period covered

### 3. Manual Payment Processing
- Admin reviews pending payouts in `/admin/payouts`
- For each payout:
  1. Admin processes payment manually via M-Pesa Business Platform
  2. Admin marks the payout as "Completed" in the system
  3. Optional: Add notes about the transaction

### 4. Weekly Reminders
- Every Monday morning, admin receives an email reminder
- Email includes:
  - Number of pending payouts
  - Total amount to be paid
  - Breakdown by sellers and delivery partners
  - Direct link to payout management page

## Admin Dashboard Features

### Payout Management Page (`/admin/payouts`)

**Summary Cards:**
- Pending Payouts count
- Total Amount to be paid
- Number of Sellers awaiting payment
- Number of Delivery Partners awaiting payment

**Payout Table:**
- Filter by status (Pending, Completed, Failed)
- Filter by recipient type (Sellers, Delivery Partners)
- View all payout details
- Process individual payouts

**Actions:**
- Generate New Payouts: Creates payout records for the current period
- Process Payout: Mark a payout as completed or failed
- Add Notes: Document payment details or issues

## Database Schema

### Payout Model
```prisma
model Payout {
  id               String              @id @default(uuid())
  recipientId      String              // User ID
  recipientType    PayoutRecipientType // SELLER or DELIVERY_PERSON
  recipientName    String
  amount           Float
  payoutMethod     PayoutMethod        // MPESA_TILL or MPESA_PAYBILL
  payoutNumber     Int
  periodStart      DateTime
  periodEnd        DateTime
  status           PayoutStatus        // PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED
  processedAt      DateTime?
  processedBy      String?             // Admin user ID
  notes            String?
  createdAt        DateTime
  updatedAt        DateTime
}
```

## Setup Instructions

### 1. Run Database Migration
```bash
npx prisma migrate dev --name add_payout_system
```

### 2. Generate Prisma Client
```bash
npx prisma generate
```

### 3. Set Up Weekly Reminder (Optional)

**Option A: Using Vercel Cron Jobs (Recommended for production)**

Add to `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/weekly-payout-reminder",
      "schedule": "0 8 * * 1"
    }
  ]
}
```

Create API route at `app/api/cron/weekly-payout-reminder/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { sendWeeklyPayoutReminder } from "@/lib/payout-reminder";

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await sendWeeklyPayoutReminder();
  return NextResponse.json({ success: true });
}
```

**Option B: Manual Script Execution**

Run manually every Monday:
```bash
npx tsx scripts/send-weekly-payout-reminder.ts
```

**Option C: Local Cron Job (Linux/Mac)**

Add to crontab:
```bash
# Run every Monday at 8 AM
0 8 * * 1 cd /path/to/project && npx tsx scripts/send-weekly-payout-reminder.ts
```

## Usage Workflow

### Weekly Routine (Every Monday)

1. **Receive Email Reminder**
   - Check your email for the weekly payout reminder
   - Review the summary (number of payouts, total amount)

2. **Access Admin Dashboard**
   - Go to `/admin/payouts`
   - Review all pending payouts

3. **Generate New Payouts (if needed)**
   - Click "Generate New Payouts" to create records for the current week
   - System automatically calculates earnings for the period

4. **Process Each Payout**
   - For each pending payout:
     a. Note the recipient name, amount, and account number
     b. Log in to M-Pesa Business Platform
     c. Send payment to the specified Till or Paybill number
     d. Return to admin dashboard
     e. Click "Process" on the payout
     f. Mark as "Completed" and add transaction reference in notes
     g. If payment fails, mark as "Failed" with reason

5. **Verify Completion**
   - Ensure all payouts are processed
   - Check that total amounts match your M-Pesa transactions

## Important Notes

### For Sellers
- Sellers must provide their M-Pesa Till or Paybill number during registration
- Earnings are calculated after platform commission (default 7%)
- Only completed orders are included in payout calculations

### For Delivery Partners
- Delivery partners must provide their M-Pesa Till or Paybill number during registration
- Earnings equal the transport cost for each completed delivery
- Only delivered orders are included in payout calculations

### Payment Processing
- Always verify the account number before sending payment
- Keep transaction references for record-keeping
- Add notes in the system for audit trail
- Contact recipients if there are payment issues

### Troubleshooting
- If a seller/delivery partner hasn't provided payout details, they won't appear in payouts
- Failed payments can be retried by marking them as "Pending" again
- Historical payouts can be viewed by filtering by "Completed" status

## API Endpoints

- `GET /api/admin/payouts` - Fetch all payouts with filters
- `POST /api/admin/payouts/generate` - Generate new payout records
- `POST /api/admin/payouts/[id]/complete` - Mark payout as completed
- `POST /api/admin/payouts/[id]/fail` - Mark payout as failed

## Security

- Only users with ADMIN role can access payout management
- All payout actions are logged with admin user ID and timestamp
- Payment details are stored securely in the database
- Email reminders are sent only to verified admin accounts
