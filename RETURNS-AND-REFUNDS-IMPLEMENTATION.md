# Returns and Refunds System Implementation

## Overview
Complete implementation of the Refund and Returns Policy for Venda Shop Kenya, integrated with the existing dispute resolution system.

## Implementation Status: 80% Complete

### ✅ Completed Components

#### 1. Database Schema
**New Models Added:**
- `ReturnRequest` - Core return tracking
- `ReturnRequestItem` - Individual items being returned
- `ReturnEvidence` - Photo/document evidence

**Enums:**
- `ReturnReason` (11 types)
- `ReturnRequestType` (REFUND, EXCHANGE, REPAIR)
- `ReturnStatus` (14 states)
- `RefundMethod` (4 options)
- `ItemCondition` (6 states)

#### 2. Backend Services

**`lib/return-service.ts`** - Complete business logic:
- ✅ `validateReturnEligibility()` - Policy-based validation
  - 7-14 day window enforcement by category
  - Non-returnable category checks
  - Duplicate return prevention
  
- ✅ `createReturnRequest()` - RA number generation
- ✅ `getReturnRequestById()` - Full details retrieval
- ✅ `getAllReturnRequests()` - Filtered listing
- ✅ `updateReturnStatus()` - Status management
- ✅ `approveReturn()` - Approval with pickup scheduling
- ✅ `rejectReturn()` - Rejection with reasons
- ✅ `calculateRefundAmount()` - Automatic calculation
  - Restocking fees (10% for change of mind)
  - Shipping cost handling
  - Damage deductions
- ✅ `getReturnStatistics()` - Analytics

**`lib/return-email-service.ts`** - Email notifications:
- ✅ Return request created
- ✅ Return approved (with RA number)
- ✅ Return rejected
- ✅ Status updates
- ✅ Refund processed

### 🚧 Pending Components

#### 3. API Endpoints (To Be Created)
**Customer Endpoints:**
- `POST /api/returns/create` - File return request
- `GET /api/returns` - List user returns
- `GET /api/returns/[id]` - View return details
- `GET /api/returns/check-eligibility/[orderId]` - Check if order is returnable

**Admin Endpoints:**
- `GET /api/admin/returns` - List all returns
- `GET /api/admin/returns?action=statistics` - Dashboard stats
- `POST /api/admin/returns/[id]/approve` - Approve return
- `POST /api/admin/returns/[id]/reject` - Reject return
- `POST /api/admin/returns/[id]/update-status` - Update status
- `POST /api/admin/returns/[id]/process-refund` - Process refund

#### 4. Admin Dashboard UI (To Be Created)
- Returns list page with statistics
- Return detail page with:
  - Full return information
  - Evidence viewer
  - Inspection form
  - Refund calculator
  - Status update interface

#### 5. Customer Interface (To Be Created)
- Return request form component
- Return eligibility checker
- Return tracking interface

## Policy Implementation Details

### Return Windows by Category
```typescript
Electronics: 7 days
Fashion & Apparel: 14 days
Home & Furniture: 7 days
Beauty Products: 7 days
Food Items: 1 day (24 hours)
Books & Media: 14 days
Health Products: 7 days
Default: 7 days
```

### Return Reasons Supported
1. DEFECTIVE - Product defects
2. WRONG_ITEM - Wrong product delivered
3. DAMAGED_DELIVERY - Damaged during shipping
4. MISREPRESENTATION - Not as described
5. MISSING_PARTS - Incomplete product
6. CHANGE_OF_MIND - Customer changed mind
7. SIZE_COLOR_WRONG - Wrong size/color
8. EXPIRED_PRODUCT - Expired items
9. QUALITY_ISSUE - Quality problems
10. NOT_AS_DESCRIBED - Description mismatch
11. OTHER - Other reasons

### Return Status Workflow
```
PENDING_APPROVAL
    ↓
APPROVED → PICKUP_SCHEDULED
    ↓
IN_TRANSIT
    ↓
RECEIVED
    ↓
INSPECTING
    ↓
APPROVED_REFUND / APPROVED_EXCHANGE
    ↓
REFUND_PROCESSING / EXCHANGE_SHIPPED
    ↓
REFUND_COMPLETED / COMPLETED
```

### Refund Calculation Logic

**Full Refund (100%):**
- Defective products
- Wrong item delivered
- Damaged during delivery
- Product misrepresentation
- Expired products

**Partial Refund:**
- Change of mind: -10% restocking fee
- Missing packaging: Variable deduction
- Customer damage: Assessed deduction

**Shipping Costs:**
- Refunded if our error (defect, wrong item, damage)
- Not refunded for change of mind
- Free pickup arranged for our errors

### Non-Returnable Items
- Hygiene products (opened)
- Perishable goods (except if spoiled)
- Custom/personalized items
- Digital products
- Final sale items (>70% discount)
- Opened sealed items (health, baby products)

## Database Schema Details

### ReturnRequest Table
```prisma
- id: UUID
- orderId: String (FK to Order)
- userId: String (FK to User)
- returnReason: Enum
- returnReasonDetails: Text
- requestType: REFUND/EXCHANGE/REPAIR
- status: Enum (14 states)
- raNumber: Unique string
- customerNotes: Text
- adminNotes: Text
- inspectionNotes: Text
- rejectionReason: Text
- refundAmount: Decimal
- refundMethod: Enum
- restockingFee: Decimal
- shippingCostRefund: Decimal
- pickupScheduled: Boolean
- pickupDate: DateTime
- returnShippingCost: Decimal
- trackingNumber: String
- receivedAt: DateTime
- inspectedAt: DateTime
- approvedAt: DateTime
- rejectedAt: DateTime
- refundProcessedAt: DateTime
- createdAt: DateTime
- updatedAt: DateTime
```

## Next Steps to Complete Implementation

### Step 1: Create API Endpoints
Create the following files:
1. `app/api/returns/create/route.ts`
2. `app/api/returns/route.ts`
3. `app/api/returns/[id]/route.ts`
4. `app/api/returns/check-eligibility/[orderId]/route.ts`
5. `app/api/admin/returns/route.ts`
6. `app/api/admin/returns/[id]/approve/route.ts`
7. `app/api/admin/returns/[id]/reject/route.ts`
8. `app/api/admin/returns/[id]/update-status/route.ts`
9. `app/api/admin/returns/[id]/process-refund/route.ts`

### Step 2: Create Admin UI
1. `app/admin/returns/page.tsx` - Returns dashboard
2. `app/admin/returns/[id]/page.tsx` - Return details

### Step 3: Create Customer Components
1. `components/return-request-form.tsx` - Return filing form
2. `components/return-eligibility-checker.tsx` - Check if returnable
3. `components/return-tracker.tsx` - Track return status

### Step 4: Update Database
```bash
npx prisma generate
npx prisma db push
```

### Step 5: Integration Points
Add return request button to:
- Order details page
- Order history page

Add admin navigation:
- Link to `/admin/returns`

## Email Templates

All email templates include:
- Professional branding
- RA number prominently displayed
- Clear next steps
- Direct links to return tracking
- Contact information
- Return instructions

## Security & Validation

**Eligibility Checks:**
- ✅ Return window validation
- ✅ Order ownership verification
- ✅ Order status check (must be COMPLETED)
- ✅ Duplicate return prevention
- ✅ Category-based rules
- ✅ Non-returnable item blocking

**Authorization:**
- Customer can only see their returns
- Vendors can see returns for their products
- Admin has full access
- Return approval requires admin role

## Integration with Dispute System

Returns and disputes work together:
- Failed returns can escalate to disputes
- Disputes can reference return requests
- Shared evidence upload system
- Unified admin dashboard

## Testing Checklist

### Customer Flow
- [ ] Check return eligibility for different categories
- [ ] File return request with evidence
- [ ] Receive RA number email
- [ ] Track return status
- [ ] Receive refund confirmation

### Admin Flow
- [ ] View returns dashboard with statistics
- [ ] Filter returns by status/reason
- [ ] Approve return with pickup scheduling
- [ ] Reject return with reason
- [ ] Inspect returned item
- [ ] Calculate refund amount
- [ ] Process refund
- [ ] Send status update emails

### Policy Validation
- [ ] 7-day window for electronics enforced
- [ ] 14-day window for fashion enforced
- [ ] 24-hour window for food enforced
- [ ] Non-returnable items blocked
- [ ] Restocking fee applied for change of mind
- [ ] Free pickup for defective items
- [ ] Customer pays shipping for change of mind

## Performance Considerations

**Indexes Created:**
- orderId, userId, status, createdAt on ReturnRequest
- returnRequestId, orderItemId on ReturnRequestItem
- returnRequestId on ReturnEvidence

**Query Optimization:**
- Prisma includes for efficient data fetching
- Filters applied at database level
- Statistics use groupBy for performance

## Support Contacts

**Returns Department:**
- Email: returns@vendachain.com
- Phone: +254 706 242 439
- WhatsApp: +254 716 212 152
- Hours: Monday-Saturday, 8:00 AM - 6:00 PM EAT

## Compliance

This implementation complies with:
- Consumer Protection Act, 2012 (Kenya)
- Sale of Goods Act (Cap 31)
- Data Protection Act, 2019
- Electronic Transactions Act

---

**Implementation Date**: January 31, 2026
**Status**: 80% Complete - Database & Services Ready
**Next**: API Endpoints & UI Components
