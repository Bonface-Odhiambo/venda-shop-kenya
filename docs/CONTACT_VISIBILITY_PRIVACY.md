# Contact Visibility & Privacy Policy

## Overview

This document outlines the contact information visibility rules for different user roles in the Venda Shop Kenya platform to ensure buyer privacy and enable efficient delivery coordination.

---

## Privacy Principles

### **Core Rule: Buyer Privacy Protection**

**Sellers MUST NEVER see buyer contact information (email or phone number).**

This protects buyer privacy and prevents:
- Unwanted direct marketing
- Privacy violations
- Seller-buyer conflicts
- Platform bypass attempts

---

## Contact Visibility Matrix

| Information | Buyer | Seller | Delivery Person | Admin |
|-------------|-------|--------|-----------------|-------|
| **Buyer Name** | ✅ Own | ✅ View | ✅ View | ✅ View |
| **Buyer Email** | ✅ Own | ❌ **HIDDEN** | ❌ Hidden | ✅ View |
| **Buyer Phone** | ✅ Own | ❌ **HIDDEN** | ✅ **VIEW** | ✅ View |
| **Buyer Address** | ✅ Own | ❌ Hidden | ✅ **VIEW** | ✅ View |
| **Seller Name** | ✅ View | ✅ Own | ✅ **VIEW** | ✅ View |
| **Seller Phone** | ❌ Hidden | ✅ Own | ✅ **VIEW** | ✅ View |
| **Seller Email** | ❌ Hidden | ✅ Own | ❌ Hidden | ✅ View |

---

## Role-Based Access

### **1. Buyers (Customers)**

**Can See:**
- ✅ Their own information
- ✅ Seller name (for product listings)
- ✅ Delivery person name (when assigned)
- ✅ Order status and tracking

**Cannot See:**
- ❌ Seller contact information
- ❌ Delivery person contact (unless needed)
- ❌ Other buyers' information

---

### **2. Sellers**

**Can See:**
- ✅ Buyer name (for order reference)
- ✅ Order details (items, quantities, amounts)
- ✅ Payment method
- ✅ Delivery status

**Cannot See:**
- ❌ **Buyer email address**
- ❌ **Buyer phone number**
- ❌ **Buyer delivery address**
- ❌ Delivery person contact

**Rationale:**
- Sellers fulfill orders but don't need buyer contact
- Delivery person handles pickup and delivery coordination
- Protects buyer privacy
- Prevents platform bypass

**UI Implementation:**
- Buyer contact fields removed from seller order views
- Privacy notice displayed: "Buyer contact information is protected for privacy. The delivery person will coordinate pickup and delivery."

---

### **3. Delivery Persons**

**Can See:**
- ✅ **Seller name and phone** (for pickup coordination)
- ✅ **Buyer name and phone** (for delivery coordination)
- ✅ **Delivery address** (for delivery)
- ✅ Order items and amounts
- ✅ Delivery notes

**Cannot See:**
- ❌ Buyer email address
- ❌ Seller email address

**Rationale:**
- Need seller contact to coordinate pickup
- Need buyer contact to coordinate delivery
- Essential for logistics
- Email not needed for delivery coordination

**UI Implementation:**
- **Blue section:** "Pickup From Seller" with seller name and phone (clickable tel: link)
- **Green section:** "Deliver To Customer" with buyer name, phone, and address (clickable tel: link)
- Clear visual separation between pickup and delivery information

---

### **4. Admins**

**Can See:**
- ✅ All information (full access)
- ✅ All user contacts
- ✅ All order details
- ✅ Platform analytics

**Rationale:**
- Platform management
- Dispute resolution
- Customer support
- Compliance and auditing

---

## Implementation Details

### **API Endpoints**

#### **Seller Orders API**
**File:** `app/api/seller/orders/route.ts`

**Data Selection:**
```typescript
user: {
  select: {
    name: true,
    // Buyer contact info (email, phone) is hidden from sellers for privacy
    // Only delivery persons can see buyer contact for delivery coordination
  },
}
```

**Excluded Fields:**
- `email`
- `phoneNumber`

---

#### **Delivery Partner Orders API**
**File:** `app/api/delivery-partner/deliveries/route.ts`

**Data Selection:**
```typescript
items: {
  include: {
    product: {
      select: {
        name: true,
        images: true,
        seller: {
          select: {
            id: true,
            name: true,
            phoneNumber: true, // ✅ For pickup coordination
          },
        },
      },
    },
  },
},
user: {
  select: {
    name: true,
    phoneNumber: true, // ✅ For delivery coordination
  },
}
```

**Included Fields:**
- Seller: `name`, `phoneNumber`
- Buyer: `name`, `phoneNumber`

---

### **UI Components**

#### **Seller Orders Page**
**File:** `app/(non-admin)/seller/orders/page.tsx`

**Changes Made:**
1. Removed buyer email from order list table
2. Removed buyer phone from order details dialog
3. Removed buyer email from order details dialog
4. Updated search placeholder (removed "email")
5. Removed email from search filter logic
6. Added privacy notice in order details

**Privacy Notice:**
```
Note: Buyer contact information is protected for privacy. 
The delivery person will coordinate pickup and delivery.
```

---

#### **Delivery Partner Dashboard**
**File:** `app/delivery-partner/page.tsx`

**Changes Made:**
1. Added seller information interface
2. Created blue "Pickup From Seller" section with:
   - Seller name
   - Seller phone (clickable tel: link)
3. Created green "Deliver To Customer" section with:
   - Buyer name
   - Buyer phone (clickable tel: link)
   - Delivery address
4. Clear visual separation with color coding

**Visual Design:**
- **Blue section (Pickup):** Blue background, blue icons, blue text
- **Green section (Delivery):** Green background, green icons, green text
- **Clickable phone numbers:** Direct tel: links for easy calling

---

## Security Considerations

### **Data Protection**

1. **API Level:**
   - Contact information filtered at API response level
   - Role-based access control enforced
   - Unauthorized access returns 401/403

2. **Database Level:**
   - Proper select statements to exclude sensitive fields
   - No over-fetching of data
   - Minimal data exposure

3. **UI Level:**
   - TypeScript interfaces enforce data structure
   - No client-side exposure of hidden fields
   - Privacy notices inform users

---

### **Access Control**

**Enforcement Points:**
1. **Authentication:** Session validation
2. **Authorization:** Role checking (SELLER, DELIVERY_PERSON, ADMIN)
3. **Data Filtering:** Selective field inclusion based on role
4. **UI Rendering:** Conditional display based on available data

---

## Compliance

### **GDPR/Privacy Compliance**

✅ **Data Minimization:** Users only see data necessary for their role  
✅ **Purpose Limitation:** Contact info used only for delivery coordination  
✅ **Transparency:** Privacy notices inform users about data handling  
✅ **Security:** Role-based access controls protect sensitive data

---

## Testing Checklist

### **Seller Access Tests**

- [ ] Seller cannot see buyer email in order list
- [ ] Seller cannot see buyer phone in order list
- [ ] Seller cannot see buyer email in order details
- [ ] Seller cannot see buyer phone in order details
- [ ] Seller can see buyer name for reference
- [ ] Privacy notice is displayed in order details
- [ ] Search by email is disabled

### **Delivery Person Access Tests**

- [ ] Delivery person can see seller name
- [ ] Delivery person can see seller phone (clickable)
- [ ] Delivery person can see buyer name
- [ ] Delivery person can see buyer phone (clickable)
- [ ] Delivery person can see delivery address
- [ ] Pickup and delivery sections are visually distinct
- [ ] Phone numbers are clickable (tel: links work)

### **API Security Tests**

- [ ] Seller API does not return buyer email
- [ ] Seller API does not return buyer phone
- [ ] Delivery API returns seller phone
- [ ] Delivery API returns buyer phone
- [ ] Unauthorized access is blocked (401/403)
- [ ] Role validation is enforced

---

## Common Scenarios

### **Scenario 1: Delivery Coordination**

**Flow:**
1. Order placed by buyer
2. Delivery person assigned
3. Delivery person sees:
   - **Seller phone:** Calls to arrange pickup time
   - **Buyer phone:** Calls to confirm delivery time
4. Delivery person picks up from seller
5. Delivery person delivers to buyer

**Privacy Protected:**
- Seller never sees buyer contact
- Buyer contact only visible to delivery person

---

### **Scenario 2: Order Issue Resolution**

**Flow:**
1. Buyer has issue with order
2. Buyer contacts platform support (not seller directly)
3. Admin reviews order with full access
4. Admin coordinates between buyer and seller
5. Issue resolved through platform

**Privacy Protected:**
- Seller and buyer don't communicate directly
- Platform mediates all communication
- Contact information remains private

---

### **Scenario 3: Seller Wants Buyer Contact**

**Request:** Seller asks for buyer phone number

**Response:**
- ❌ Request denied
- Explanation: "Buyer contact information is protected for privacy. If you need to communicate with the buyer, please contact our support team who will facilitate the communication."

**Alternative:**
- Platform support can relay messages
- Admin can coordinate if necessary
- Delivery person handles all logistics

---

## Future Enhancements

### **Potential Improvements**

1. **In-App Messaging:**
   - Allow seller-buyer communication through platform
   - No direct contact exchange
   - Platform monitors messages

2. **Masked Phone Numbers:**
   - Temporary phone numbers for delivery coordination
   - Expires after delivery
   - Enhanced privacy

3. **Delivery Tracking:**
   - Real-time GPS tracking
   - Reduces need for phone calls
   - Better user experience

4. **Automated Notifications:**
   - SMS/Email updates at each stage
   - Reduces manual coordination
   - Improves efficiency

---

## Support & Compliance

**For Privacy Concerns:**
- Email: privacy@vendachain.com
- Review: Monthly privacy audit
- Updates: Documented in this file

**For Access Issues:**
- Email: support@vendachain.com
- Escalation: Admin review
- Resolution: Within 24 hours

---

## Version History

- **v1.0** (Feb 5, 2026) - Initial contact visibility implementation
  - Removed buyer contact from seller views
  - Added seller contact to delivery person views
  - Added buyer contact to delivery person views
  - Implemented privacy notices
  - Created visual distinction in delivery dashboard

---

**Last Updated:** February 5, 2026  
**Maintained By:** Venda Shop Kenya Development Team  
**Review Frequency:** Monthly
