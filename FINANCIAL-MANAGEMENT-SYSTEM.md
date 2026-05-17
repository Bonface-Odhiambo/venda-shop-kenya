# Financial Management System

## Overview
Comprehensive financial management system for tracking commissions, weekly payouts, and quarterly reports. Designed to eliminate the need for external accountants by providing automated financial tracking and reporting.

## Key Features

### 1. **Automated Commission Tracking (7%)**
- **Sales Commission**: 7% from all product sales
- **Delivery Commission**: 7% from all delivery fees
- Real-time tracking of platform earnings
- Weekly and quarterly aggregation

### 2. **Weekly Payout System**
- **Automated Calculation**: Generates payouts every week for sellers and delivery persons
- **Saturday 7 PM Deadline**: All payouts reconciled and ready for processing by Saturday 7 PM
- **Net Amount Calculation**: Automatically deducts 7% commission from gross amounts
- **Status Tracking**: PENDING → APPROVED → PROCESSING → COMPLETED

### 3. **Quarterly Financial Reports**
- Complete revenue breakdown
- Commission analysis (sales + delivery)
- Payout summaries (sellers + delivery persons)
- Order statistics
- Payment method breakdown (M-Pesa vs Card)
- Export functionality for accounting

## Database Schema

### PlatformEarnings
Tracks commission earnings for each completed order:
- `salesCommission`: 7% from product sales
- `deliveryCommission`: 7% from delivery fees
- `totalEarnings`: Combined platform earnings
- `sellerAmount`: Amount due to seller (after commission)
- `deliveryPersonAmount`: Amount due to delivery person (after commission)
- `weekNumber`, `year`, `quarter`: Time-based indexing

### WeeklyPayout
Manages weekly payouts to sellers and delivery persons:
- `recipientId`, `recipientType`: Who receives the payout
- `grossAmount`: Total before commission
- `platformCommission`: 7% deducted
- `netAmount`: Final payout amount
- `payoutMethod`, `payoutNumber`: Payment details (M-Pesa Paybill/Till)
- `status`: Payment processing status
- `weekStart`, `weekEnd`: Payout period

### QuarterlyReport
Comprehensive quarterly financial summary:
- Revenue totals and breakdowns
- Commission summaries
- Payout totals
- Order statistics
- Payment method analysis

## API Endpoints

### Weekly Payouts
**GET** `/api/admin/financials/weekly-payouts`
- Fetch existing payouts for current or specified week
- Query params: `weekNumber`, `year`

**POST** `/api/admin/financials/weekly-payouts`
- Generate payouts for current or specified week
- Calculates all seller and delivery person earnings
- Deducts 7% commission automatically

### Commission Summary
**GET** `/api/admin/financials/commission-summary`
- Get weekly commission breakdown
- Shows sales commission, delivery commission, and total earnings
- Query params: `weekNumber`, `year`

### Quarterly Report
**GET** `/api/admin/financials/quarterly-report`
- Fetch or generate quarterly financial report
- Query params: `quarter` (1-4), `year`

**POST** `/api/admin/financials/quarterly-report`
- Force regenerate quarterly report
- Updates all financial metrics

### Process Payout
**POST** `/api/admin/financials/process-payout`
- Update payout status (PENDING → APPROVED → COMPLETED)
- Add payment reference and notes
- Track who processed the payout

## Admin Dashboard

### Location
`/admin/financials`

### Features

#### Summary Cards
1. **Payouts Due**: Total amount pending for current week
2. **This Week's Commission**: Platform earnings for current week
3. **Quarterly Revenue**: Total revenue for current quarter
4. **Platform Earnings**: Total commission for current quarter

#### Weekly Commission Breakdown
- Sales Commission (7%)
- Delivery Commission (7%)
- Total Platform Earnings
- Order count

#### Weekly Payouts List
- All sellers and delivery persons due for payment
- Gross amount, commission deducted, net amount
- Payment method and account details
- Status indicators
- Action buttons (Approve, Mark Paid)

#### Quarterly Report
- Revenue breakdown (total, M-Pesa, Card)
- Commission breakdown (sales, delivery)
- Payout summaries (sellers, delivery persons)
- Order statistics (total, completed, cancelled)
- Export functionality

## Workflow

### Weekly Payout Process

**Monday - Friday**: Orders are processed normally
- Platform automatically tracks commissions on completed orders
- Earnings accumulate in `PlatformEarnings` table

**Saturday by 7 PM**:
1. Admin clicks "Generate Payouts" button
2. System calculates all earnings for the week
3. Deducts 7% commission from each seller/delivery person
4. Creates `WeeklyPayout` records with status PENDING
5. Admin reviews all payouts in dashboard
6. Admin approves payouts (status → APPROVED)
7. Admin processes payments via M-Pesa
8. Admin marks payouts as COMPLETED with payment reference

### Quarterly Report Process

**End of Quarter**:
1. Admin navigates to Financials dashboard
2. Quarterly report auto-generates or can be manually triggered
3. Review all financial metrics
4. Export report for records
5. Use for tax filing, investor reports, or business analysis

## Commission Calculation

### Sales Commission (7%)
```
Product Price: KES 1,000
Quantity: 2
Subtotal: KES 2,000

Platform Commission: KES 2,000 × 7% = KES 140
Seller Receives: KES 2,000 - KES 140 = KES 1,860
```

### Delivery Commission (7%)
```
Delivery Fee: KES 200

Platform Commission: KES 200 × 7% = KES 14
Delivery Person Receives: KES 200 - KES 14 = KES 186
```

### Total Platform Earnings
```
Sales Commission: KES 140
Delivery Commission: KES 14
Total Earnings: KES 154
```

## Automation Features

### Automatic Earnings Calculation
- Triggered when order status changes to COMPLETED
- Calculates commissions immediately
- Stores in `PlatformEarnings` table
- Links to order for audit trail

### Weekly Aggregation
- Groups earnings by week number and year
- Aggregates by seller and delivery person
- Deducts commission automatically
- Generates payout records ready for processing

### Quarterly Aggregation
- Summarizes all financial data for the quarter
- Breaks down by payment method, order status
- Calculates total commissions earned
- Provides complete financial picture

## Reports Available

### 1. Weekly Commission Report
- Total sales commission
- Total delivery commission
- Total platform earnings
- Number of orders
- Week period (start/end dates)

### 2. Weekly Payout Report
- List of all sellers and amounts due
- List of all delivery persons and amounts due
- Gross amounts, commissions, net amounts
- Payment methods and account numbers
- Status of each payout

### 3. Quarterly Financial Report
- **Revenue**: Total, M-Pesa, Card breakdown
- **Commissions**: Sales, Delivery, Total
- **Payouts**: Sellers, Delivery Persons, Total
- **Orders**: Total, Completed, Cancelled
- **Profit**: Platform earnings after payouts

## Benefits

### For Business
✅ **No Accountant Needed**: Automated financial tracking and reporting
✅ **Real-time Insights**: Always know your earnings and obligations
✅ **Audit Trail**: Complete record of all transactions and commissions
✅ **Tax Ready**: Quarterly reports ready for tax filing
✅ **Scalable**: Handles growing transaction volumes automatically

### For Sellers & Delivery Persons
✅ **Transparent**: Clear breakdown of earnings and commissions
✅ **Predictable**: Weekly payout schedule (every Saturday)
✅ **Fair**: Consistent 7% commission rate
✅ **Trackable**: Can see payout status in real-time

### For Admins
✅ **Efficient**: One-click payout generation
✅ **Organized**: All payouts ready by Saturday 7 PM
✅ **Controlled**: Approve/reject individual payouts
✅ **Documented**: Payment references and notes for each payout

## Security & Compliance

- **Admin-only Access**: All financial endpoints require ADMIN role
- **Audit Logging**: Tracks who processed each payout
- **Payment References**: Links payouts to actual M-Pesa transactions
- **Data Integrity**: Immutable earnings records linked to orders
- **Quarterly Archives**: Historical reports for compliance

## Future Enhancements

- Automated M-Pesa payout integration
- Email notifications for pending payouts
- Seller/Delivery person payout history view
- Tax calculation and withholding
- Bank transfer integration
- Multi-currency support
- Advanced analytics and forecasting

## Implementation Status

✅ Database schema created
✅ Financial calculation library implemented
✅ API endpoints created
✅ Admin dashboard built
✅ Commission tracking (7% sales + 7% delivery)
✅ Weekly payout system
✅ Quarterly reporting
✅ Automated earnings calculation
✅ Payout status management

**Status**: FULLY IMPLEMENTED AND READY FOR USE

## Getting Started

1. Navigate to `/admin/financials` in admin panel
2. View current week's commission summary
3. Click "Generate Payouts" to create weekly payouts
4. Review and approve each payout
5. Process payments via M-Pesa
6. Mark payouts as completed
7. View quarterly report at end of quarter
8. Export reports for accounting

The system is now ready to handle all your financial management needs without requiring an external accountant!
