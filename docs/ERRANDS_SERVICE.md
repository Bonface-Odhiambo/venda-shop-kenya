# Errands Service Implementation

## Overview

The Errands Service allows users to request shopping assistance for a flat fee of **KSh 200**. Users submit their shopping list, pay via MPESA, and our team handles the purchasing and delivery.

---

## Features

### **1. User Requirements**
- ✅ Must be logged in to access the service
- ✅ Redirects to login if not authenticated
- ✅ Protected route with session validation

### **2. Payment Integration**
- **Service Fee:** KSh 200 (fixed)
- **Payment Method:** MPESA STK Push
- **Payment Flow:**
  1. User submits errands request form
  2. MPESA STK Push initiated automatically
  3. User receives payment prompt on phone
  4. Payment confirmation tracked in database

### **3. Request Management**
- **User submits:**
  - MPESA phone number
  - Delivery location
  - Shopping list (detailed items)
  - Additional notes (optional)
- **System tracks:**
  - Request status
  - Payment confirmation
  - Assigned shopper
  - Completion status

---

## User Flow

```
1. User clicks "Errands Service" card on homepage
   ↓
2. System checks authentication
   ↓ (if not logged in)
3. Redirect to login page
   ↓ (after login)
4. User fills errands request form
   ↓
5. Submit form → MPESA STK Push initiated
   ↓
6. User completes payment on phone
   ↓
7. Confirmation page displayed
   ↓
8. Admin assigns shopper
   ↓
9. Shopper purchases items
   ↓
10. Delivery to user location
```

---

## Technical Implementation

### **Files Created**

#### **1. Frontend Components**

**`components/home/sidebar-promo-cards.tsx`**
- Promotional cards displayed below categories sidebar
- Three cards: Request Deal, Errands Service, Flash Sales
- Links to respective pages
- Modern gradient design with badges

**`app/(non-admin)/errands-request/page.tsx`**
- Main errands request page
- Authentication check (redirects if not logged in)
- Displays service information and pricing
- Renders the request form

**`app/(non-admin)/errands-request/_components/errands-request-form.tsx`**
- Client component for form submission
- Fields: phone number, delivery location, shopping list, notes
- Initiates MPESA payment on submit
- Shows loading states and success messages

**`app/(non-admin)/errands-request/confirmation/page.tsx`**
- Confirmation page after request submission
- Displays request details
- Shows payment status
- Links to continue shopping or view profile

#### **2. Backend API**

**`app/api/errands/request/route.ts`**
- POST endpoint for creating errands requests
- Validates user authentication
- Creates database record
- Initiates MPESA STK Push for KSh 200
- Returns request ID for confirmation page

#### **3. Database Schema**

**`prisma/schema.prisma`**

Added `ErrandsRequest` model:
```prisma
model ErrandsRequest {
  id                      String              @id @default(uuid())
  userId                  String
  phoneNumber             String
  deliveryLocation        String
  shoppingList            String              @db.Text
  additionalNotes         String?             @db.Text
  serviceFee              Float               @default(200)
  status                  ErrandsRequestStatus @default(PENDING_PAYMENT)
  mpesaCheckoutRequestId  String?
  paymentConfirmed        Boolean             @default(false)
  assignedShopperId       String?
  completedAt             DateTime?
  createdAt               DateTime            @default(now())
  updatedAt               DateTime            @updatedAt
  user                    User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("errands_request")
}

enum ErrandsRequestStatus {
  PENDING_PAYMENT
  PAYMENT_FAILED
  PAID
  ASSIGNED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}
```

Added relation to User model:
```prisma
errandsRequests          ErrandsRequest[]
```

---

## Request Status Flow

| Status | Description |
|--------|-------------|
| `PENDING_PAYMENT` | Request created, awaiting MPESA payment |
| `PAYMENT_FAILED` | MPESA payment failed or cancelled |
| `PAID` | Payment confirmed, awaiting shopper assignment |
| `ASSIGNED` | Shopper assigned to handle the request |
| `IN_PROGRESS` | Shopper is purchasing items |
| `COMPLETED` | Items delivered to customer |
| `CANCELLED` | Request cancelled by user or admin |

---

## Homepage Integration

### **Sidebar Promo Cards**

Located below the categories sidebar on the homepage:

1. **Request a Deal** (Blue gradient)
   - Links to `/request-deal`
   - Badge: "Popular"

2. **Errands Service** (Orange gradient)
   - Links to `/errands-request`
   - Badge: "KSh 200"

3. **Flash Sales** (Green gradient)
   - Links to products section
   - Badge: "Hot"

### **Updated Homepage Layout**

```
┌─────────────────────────────────────────────────┐
│  Categories Sidebar  │  Main Content Area       │
│  ┌──────────────┐   │  ┌──────────────────┐   │
│  │ All Products │   │  │  Hero Banner     │   │
│  │ Category 1   │   │  │  (Carousel)      │   │
│  │ Category 2   │   │  └──────────────────┘   │
│  └──────────────┘   │                          │
│                     │  ┌──────────────────┐   │
│  ┌──────────────┐   │  │  Products Grid   │   │
│  │ Request Deal │   │  │  [Product Cards] │   │
│  └──────────────┘   │  └──────────────────┘   │
│  ┌──────────────┐   │                          │
│  │ Errands      │   │                          │
│  │ Service      │   │                          │
│  └──────────────┘   │                          │
│  ┌──────────────┐   │                          │
│  │ Flash Sales  │   │                          │
│  └──────────────┘   │                          │
└─────────────────────────────────────────────────┘
```

---

## Security Features

### **Authentication**
- ✅ Protected routes using Better Auth
- ✅ Session validation on server-side
- ✅ Automatic redirect to login if not authenticated
- ✅ Callback URL preserves intended destination

### **Payment Security**
- ✅ MPESA integration for secure payments
- ✅ STK Push for seamless payment experience
- ✅ Payment confirmation tracking
- ✅ Transaction IDs stored for audit trail

### **Data Validation**
- ✅ Required fields validation (phone, location, shopping list)
- ✅ User ID verification
- ✅ Request ownership validation
- ✅ Status tracking for accountability

---

## Admin Features (Future Enhancement)

### **Errands Management Dashboard**
- View all errands requests
- Filter by status
- Assign shoppers to requests
- Track payment confirmations
- Mark requests as completed
- View request history

### **Shopper Assignment**
- Assign available shoppers
- Track shopper performance
- Monitor completion rates
- Handle disputes

---

## API Endpoints

### **POST /api/errands/request**

**Authentication:** Required

**Request Body:**
```json
{
  "phoneNumber": "254712345678",
  "deliveryLocation": "Westlands, Nairobi",
  "shoppingList": "2kg rice\n1 liter milk\nBread",
  "additionalNotes": "Please call when you arrive"
}
```

**Response (Success):**
```json
{
  "success": true,
  "requestId": "uuid-here",
  "message": "Payment initiated. Check your phone for MPESA prompt."
}
```

**Response (Error):**
```json
{
  "error": "Error message here"
}
```

---

## MPESA Integration

### **STK Push Parameters**
- **Amount:** 200 (KSh)
- **Account Reference:** `ERRANDS-{requestId}`
- **Transaction Description:** "Venda Shop Errands Service Fee"
- **Phone Number:** User-provided MPESA number

### **Payment Callback**
- MPESA callback updates request status
- Payment confirmation sets `paymentConfirmed` to `true`
- Status changes from `PENDING_PAYMENT` to `PAID`

---

## User Experience

### **Form Validation**
- Phone number format validation
- Required field indicators
- Real-time error messages
- Loading states during submission

### **Visual Feedback**
- Success toast notifications
- Loading spinners
- Confirmation page with details
- Clear status indicators

### **Mobile Optimization**
- Responsive form layout
- Touch-friendly buttons
- Mobile-optimized payment flow
- SMS payment prompts

---

## Testing Checklist

- [ ] User can access errands request page when logged in
- [ ] Unauthenticated users redirected to login
- [ ] Form validation works correctly
- [ ] MPESA STK Push initiated successfully
- [ ] Payment confirmation updates database
- [ ] Confirmation page displays correct details
- [ ] Request appears in user's profile
- [ ] Admin can view and manage requests

---

## Future Enhancements

1. **Real-time Updates**
   - WebSocket notifications for status changes
   - Push notifications for payment confirmation
   - Live tracking of shopper location

2. **Advanced Features**
   - Image upload for shopping list
   - Voice notes for additional instructions
   - Estimated delivery time
   - Rating system for shoppers

3. **Analytics**
   - Track popular items
   - Monitor service usage
   - Measure customer satisfaction
   - Optimize shopper assignments

4. **Integration**
   - Link with existing order system
   - Combine with regular shopping cart
   - Loyalty points for errands service
   - Subscription plans for frequent users

---

## Pricing Model

**Current:** Flat fee of KSh 200 per request

**Future Considerations:**
- Distance-based pricing
- Item quantity surcharges
- Premium same-day delivery
- Subscription tiers with discounts

---

## Support

**For Users:**
- Contact: support@vendashop.co.ke
- Phone: +254 XXX XXX XXX
- Hours: 8 AM - 8 PM EAT

**For Technical Issues:**
- Email: dev@vendashop.co.ke
- GitHub: [Repository Link]

---

## Version History

- **v1.0** (Feb 6, 2026) - Initial implementation
  - Basic errands request functionality
  - MPESA payment integration
  - User authentication
  - Confirmation page
  - Database schema

---

**Last Updated:** February 6, 2026  
**Maintained By:** Venda Shop Kenya Development Team
