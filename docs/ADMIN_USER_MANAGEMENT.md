# Admin User Management - Complete Access Guide

## Overview

Admins have **full access** to all user information including contact details for all user types (buyers, sellers, delivery persons). This document outlines the complete admin user management capabilities.

---

## Admin Access Privileges

### **Full Contact Information Access**

Admins can see **ALL** user contact information:

| Information | Access Level |
|-------------|--------------|
| **User Name** | ✅ Full Access |
| **Email Address** | ✅ Full Access |
| **Phone Number** | ✅ Full Access |
| **User ID** | ✅ Full Access |
| **Role** | ✅ Full Access |
| **Status** | ✅ Full Access |
| **Business Info** | ✅ Full Access |
| **Activity Data** | ✅ Full Access |

---

## User Management Interface

### **Location**
`/admin/users` - User Data Management Page

### **Features**

#### **1. User Table Display**

**Columns:**
- **User:** Name, email verification status
- **Contact:** Email and phone number (both displayed)
- **Role & Status:** User role badge, seller/delivery status
- **Business Info:** Store name, location
- **Activity:** Order count, product count
- **Joined:** Registration date
- **Management Actions:** View details, change role, contact

**Phone Number Display:**
```tsx
{user.phoneNumber && (
  <div className="flex items-center space-x-1 text-sm">
    <Phone className="h-3 w-3" />
    <span>{user.phoneNumber}</span>
  </div>
)}
```

**Location:** Lines 272-277 in `user-data-management.tsx`

---

#### **2. User Details Dialog**

**Personal Information Section:**
- Name
- Email
- **Phone:** Displayed with fallback "Not provided"
- Email verification status
- Role

**Phone Number Display:**
```tsx
<p>
  <strong>Phone:</strong>{" "}
  {selectedUser.phoneNumber || "Not provided"}
</p>
```

**Location:** Lines 370-373 in `user-data-management.tsx`

---

#### **3. Search Functionality**

**Search by:**
- Name
- Email
- **Phone number** ✅
- Store name

**Search Implementation:**
```tsx
const matchesSearch =
  user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
  (user.phoneNumber && user.phoneNumber.includes(searchTerm)) ||
  (user.storeName && user.storeName.toLowerCase().includes(searchTerm.toLowerCase()));
```

**Location:** Lines 116-121 in `user-data-management.tsx`

---

#### **4. CSV Export**

**Exported Fields:**
- Name
- Email
- **Phone** (or "N/A" if not provided)
- Role
- Store Name
- Email Verified
- Status
- Orders
- Products
- Joined Date

**Export Implementation:**
```tsx
const csvData = filteredUsers.map((user) => ({
  Name: user.name,
  Email: user.email,
  Phone: user.phoneNumber || "N/A",
  Role: user.role,
  // ... other fields
}));
```

**Location:** Lines 157-173 in `user-data-management.tsx`

---

#### **5. Contact Actions**

**Direct Contact Options:**

**Email Button:**
- Opens email composition
- Pre-fills recipient email and name
- Redirects to `/admin/send-email`

**Phone Button:**
- Only shown if user has phone number
- Opens phone dialer with `tel:` link
- One-tap calling

**Implementation:**
```tsx
<Button
  variant="ghost"
  size="sm"
  onClick={() => window.open(`tel:${user.phoneNumber}`)}
  title="Call Phone"
>
  <Phone className="h-4 w-4" />
</Button>
```

**Location:** Lines 602-613 in `user-data-management.tsx`

---

## Data Fetching

### **API Endpoint**
Server-side data fetching in `app/admin/users/page.tsx`

**Fields Retrieved:**
```tsx
const users = await prisma.user.findMany({
  select: {
    id: true,
    name: true,
    email: true,
    phoneNumber: true, // ✅ Phone number included
    role: true,
    emailVerified: true,
    createdAt: true,
    storeName: true,
    sellerStatus: true,
    deliveryPersonStatus: true,
    sellerLocation: {
      select: {
        locationName: true,
      },
    },
    deliveryPersonLocation: {
      select: {
        locationName: true,
      },
    },
    _count: {
      select: {
        orders: true,
        products: true,
      },
    },
  },
  orderBy: { createdAt: "desc" },
});
```

**Location:** Lines 5-35 in `app/admin/users/page.tsx`

---

## User Roles Managed

### **1. Buyers (BUYER)**
- View all buyer contact information
- See order history
- Email verification status

### **2. Sellers (SELLER)**
- View seller contact information
- See store name and location
- View product count
- See seller status (APPROVED, PENDING, SUSPENDED)

### **3. Delivery Persons (DELIVERY_PERSON)**
- View delivery person contact information
- See delivery location
- View delivery count
- See delivery status (APPROVED, PENDING, SUSPENDED)

### **4. Admins (ADMIN)**
- View all admin information
- Cannot change other admin roles
- Full platform access

---

## Role Management

### **Change User Role**

**Available Actions:**
- Set as Buyer
- Set as Seller
- Set as Delivery Person
- Promote to Admin (requires confirmation)

**API Endpoint:** `/api/admin/users/role`

**Implementation:**
```tsx
const handleRoleChange = async (userId: string, newRole: string) => {
  const response = await fetch("/api/admin/users/role", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, role: newRole }),
  });
  // ... handle response
};
```

**Location:** Lines 128-154 in `user-data-management.tsx`

---

## Filtering & Sorting

### **Role Filter**

**Options:**
- All Roles
- Buyers
- Sellers
- Delivery Persons
- Admins

**Implementation:**
```tsx
const matchesRole = roleFilter === "all" || user.role === roleFilter;
```

### **Sorting**
- Default: Most recent first (by `createdAt DESC`)

---

## Privacy & Security

### **Admin Access Justification**

Admins can see all phone numbers for:

1. **Customer Support:**
   - Direct contact for issue resolution
   - Account verification
   - Emergency situations

2. **Platform Management:**
   - User verification
   - Fraud prevention
   - Compliance requirements

3. **Dispute Resolution:**
   - Mediate seller-buyer conflicts
   - Coordinate with delivery persons
   - Investigate issues

4. **Business Operations:**
   - Contact sellers for onboarding
   - Coordinate with delivery persons
   - Platform announcements

### **Access Control**

**Authentication:**
- Must be logged in
- Must have ADMIN role
- Session validated

**Authorization:**
- Only admins can access `/admin/users`
- Role-based access control enforced
- Audit trail maintained

---

## Use Cases

### **1. User Support**

**Scenario:** Buyer reports account issue

**Admin Actions:**
1. Search user by email or phone
2. View user details
3. Check email verification status
4. Contact user via email or phone
5. Resolve issue

---

### **2. Seller Onboarding**

**Scenario:** New seller application

**Admin Actions:**
1. Filter by role: Sellers
2. Filter by status: Pending
3. View seller details (phone, store name, location)
4. Call seller to verify information
5. Approve or reject application

---

### **3. Delivery Coordination**

**Scenario:** Delivery person issue

**Admin Actions:**
1. Search delivery person by name or phone
2. View delivery location and activity
3. Call delivery person to discuss issue
4. Update status if needed

---

### **4. Platform Analytics**

**Scenario:** Export user data for analysis

**Admin Actions:**
1. Apply filters (role, search)
2. Click "Export CSV"
3. Download file with all user data including phone numbers
4. Analyze in spreadsheet

---

## Contact Visibility Summary

### **Complete Visibility Matrix**

| User Type | Buyer Info | Seller Info | Delivery Info | Admin Info |
|-----------|------------|-------------|---------------|------------|
| **Buyer** | Own only | Name only | Name only | None |
| **Seller** | Name only | Own only | None | None |
| **Delivery Person** | Name + Phone | Name + Phone | Own only | None |
| **Admin** | **ALL** ✅ | **ALL** ✅ | **ALL** ✅ | **ALL** ✅ |

---

## Best Practices

### **1. Data Privacy**

- Only access user data when necessary
- Use contact information for legitimate purposes
- Maintain confidentiality
- Follow GDPR/privacy regulations

### **2. Communication**

- Use professional tone
- Document all user interactions
- Respond promptly to user issues
- Escalate when appropriate

### **3. Role Management**

- Verify user identity before role changes
- Confirm admin promotions
- Document role change reasons
- Notify users of role changes

### **4. Data Export**

- Export only necessary data
- Secure exported files
- Delete exports after use
- Limit export access

---

## Technical Details

### **Files Involved**

1. **`app/admin/users/page.tsx`**
   - Server-side data fetching
   - Includes phoneNumber in select

2. **`app/admin/_components/user-data-management.tsx`**
   - User table display
   - Phone number in Contact column
   - Phone number in details dialog
   - Phone number in search
   - Phone number in CSV export
   - Phone call button

3. **`app/api/admin/users/role/route.ts`**
   - Role change API endpoint
   - Admin authorization required

---

## Future Enhancements

### **Potential Additions**

1. **Advanced Filtering:**
   - Filter by email verification
   - Filter by status (active, suspended)
   - Filter by join date range

2. **Bulk Actions:**
   - Bulk email sending
   - Bulk role changes
   - Bulk export

3. **User Activity Log:**
   - View login history
   - Track user actions
   - Monitor suspicious activity

4. **Communication History:**
   - Log admin-user communications
   - Track support tickets
   - Email/call history

5. **Phone Verification:**
   - SMS verification system
   - Phone number validation
   - Duplicate phone detection

---

## Support

**For Admin Access Issues:**
- Contact: dev@vendachain.com
- Escalation: Platform owner
- Documentation: This file

**For User Privacy Concerns:**
- Contact: privacy@vendachain.com
- Review: Monthly privacy audit
- Compliance: GDPR/local regulations

---

## Version History

- **v1.0** (Feb 5, 2026) - Initial documentation
  - Documented complete admin access to user phone numbers
  - Outlined user management features
  - Detailed contact visibility matrix
  - Added best practices and use cases

---

**Last Updated:** February 5, 2026  
**Maintained By:** Venda Shop Kenya Development Team  
**Review Frequency:** Quarterly

---

## Summary

✅ **Admins have FULL access to all user phone numbers**  
✅ **Phone numbers displayed in user table**  
✅ **Phone numbers displayed in user details**  
✅ **Phone numbers searchable**  
✅ **Phone numbers exportable to CSV**  
✅ **Direct phone calling available**  
✅ **All user types included (buyers, sellers, delivery persons)**

The admin user management system is **complete and fully functional** with comprehensive phone number visibility for all users.
