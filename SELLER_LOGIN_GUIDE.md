# Seller Login & Dashboard Guide

## 🎯 Overview

The Venda Shop platform now has a complete seller authentication and dashboard system. Sellers can register, get approved by admins, and manage their products through a dedicated seller panel.

## 📋 Seller Workflow

### 1. **Seller Registration**

**URL:** `/become-seller`

**Process:**
1. User fills out the seller registration form
2. Provides KYC documents (KRA PIN, Business Permit, National ID, etc.)
3. Sets up shop location using geolocation
4. Submits application

**What Happens:**
- User role is set to `SELLER`
- Seller status is set to `PENDING`
- KYC documents are uploaded to Tigris S3
- Admin is notified of new seller application

### 2. **Admin Approval**

**URL:** `/admin/sellers` (Admin Panel)

**Admin Actions:**
- Review seller applications
- Check KYC documents
- Approve or reject sellers
- Suspend sellers if needed

**Seller Statuses:**
- `PENDING` - Awaiting admin review
- `APPROVED` - Can sell products
- `SUSPENDED` - Temporarily blocked
- `REJECTED` - Application denied

### 3. **Seller Login**

**URL:** `/login`

**Login Flow:**
```typescript
1. Seller enters email and password
2. System authenticates credentials
3. Checks user role and seller status
4. Redirects based on status:
   - APPROVED → /seller (Full dashboard access)
   - PENDING → /seller (Status message shown)
   - SUSPENDED → /seller (Suspension notice)
   - No status → /become-seller (Complete registration)
```

**Success Messages:**
- ✅ **APPROVED:** "Welcome back to your seller dashboard!"
- ℹ️ **PENDING:** "Your seller account is pending approval"
- ❌ **SUSPENDED:** "Your seller account is suspended"

### 4. **Seller Dashboard**

**URL:** `/seller`

**Access Control:**
- Must be logged in
- Must have `SELLER` role
- Only APPROVED sellers can post products

**Dashboard Features:**

#### **Tab 1: Shop Location** 📍
- View current shop location
- Update shop name
- Change shop coordinates
- Uses geolocation for accuracy

#### **Tab 2: My Products** 📦
- View all products
- Add new products
- Edit existing products
- Delete products
- Search and filter products
- Product statistics

**Product Management:**
- Upload product images
- Set prices and MOQ
- Manage inventory
- Track sales
- View order history

#### **Tab 3: KYC Documents** 🛡️
- View uploaded documents
- Check verification status
- Upload additional documents
- Download document copies

## 🔐 Authentication & Authorization

### User Roles
```typescript
enum UserRole {
  BUYER           // Regular customer
  SELLER          // Approved seller
  DELIVERY_PERSON // Delivery personnel
  ADMIN           // Platform administrator
}
```

### Seller Status
```typescript
enum SellerStatus {
  PENDING    // Awaiting approval
  APPROVED   // Can sell products
  SUSPENDED  // Temporarily blocked
  REJECTED   // Application denied (not in schema yet)
}
```

### Route Protection

**Public Routes:**
- `/` - Homepage
- `/login` - Login page
- `/signup` - Registration
- `/become-seller` - Seller registration

**Protected Routes:**
- `/seller` - Seller dashboard (requires SELLER role)
- `/admin` - Admin panel (requires ADMIN role)
- `/delivery` - Delivery panel (requires DELIVERY_PERSON role)

**Middleware Checks:**
```typescript
// In /seller route
1. Check if user is authenticated
2. Check if user has SELLER role
3. Check seller status:
   - APPROVED → Show full dashboard
   - PENDING → Show pending message
   - SUSPENDED → Show suspension notice
   - null → Redirect to /become-seller
```

## 🚀 How to Use (For Sellers)

### Step 1: Register as Seller
1. Go to `/become-seller`
2. Fill in personal information
3. Upload required KYC documents:
   - KRA PIN Certificate
   - Business Permit
   - National ID (Front & Back)
   - Certificate of Good Conduct
4. Set shop location (use GPS or search)
5. Submit application

### Step 2: Wait for Approval
- Check email for approval notification
- Status visible at `/seller`
- Typically takes 1-3 business days

### Step 3: Login
1. Go to `/login`
2. Enter email and password
3. Automatically redirected to seller dashboard

### Step 4: Start Selling
1. Navigate to "My Products" tab
2. Click "Add New Product"
3. Fill in product details:
   - Product name
   - Description
   - Category
   - Price
   - MOQ (Minimum Order Quantity)
   - Stock quantity
   - Upload images
4. Click "Publish Product"

### Step 5: Manage Products
- **Edit:** Click edit icon on product row
- **Delete:** Click delete icon (requires confirmation)
- **View Sales:** Check order statistics
- **Update Stock:** Edit product to change quantity

## 🛠️ Technical Implementation

### Database Schema

```prisma
model User {
  id                   String         @id
  email                String         @unique
  role                 UserRole       @default(BUYER)
  sellerStatus         SellerStatus?
  storeName            String?
  sellerLocation       SellerLocation?
  products             Product[]
  kycDocuments         File[]
  // ... other fields
}

model Product {
  id          String   @id
  name        String
  description String
  price       Float
  moq         Int
  stock       Int
  sellerId    String
  seller      User     @relation(fields: [sellerId])
  images      File[]
  category    ProductCategory
  // ... other fields
}
```

### Login Redirect Logic

```typescript
// app/(non-admin)/(auth)/login/page.tsx
onSuccess: async (ctx) => {
  const user = ctx.data?.user;
  
  if (user?.role === "SELLER") {
    if (user.sellerStatus === "APPROVED") {
      toast.success("Welcome back to your seller dashboard!");
      router.push("/seller");
    } else if (user.sellerStatus === "PENDING") {
      toast.info("Your seller account is pending approval");
      router.push("/seller");
    } else if (user.sellerStatus === "SUSPENDED") {
      toast.error("Your seller account is suspended");
      router.push("/seller");
    } else {
      toast.info("Complete your seller registration");
      router.push("/become-seller");
    }
  }
  // ... other role checks
}
```

### Dashboard Access Control

```typescript
// app/(non-admin)/seller/page.tsx
export default async function SellerDashboardPage() {
  const currentUser = await auth.api.getSession();
  
  // Check authentication
  if (!currentUser?.id) {
    redirect("/login?next=/seller");
  }
  
  // Check seller status
  if (currentUser.sellerStatus !== "APPROVED") {
    if (!currentUser.sellerStatus) {
      redirect("/become-seller");
    }
    
    // Show status message for PENDING/SUSPENDED
    return <StatusMessage status={currentUser.sellerStatus} />;
  }
  
  // Show full dashboard for APPROVED sellers
  return <SellerDashboard />;
}
```

## 📊 Seller Dashboard Features

### Product Management
- ✅ Create new products
- ✅ Edit existing products
- ✅ Delete products
- ✅ Upload multiple images
- ✅ Set pricing and MOQ
- ✅ Manage inventory
- ✅ Search and filter
- ✅ Pagination

### Shop Management
- ✅ Update shop name
- ✅ Change location
- ✅ View shop statistics
- ✅ Manage KYC documents

### Order Management (Coming Soon)
- View incoming orders
- Process orders
- Update order status
- Track deliveries
- Manage returns

## 🔒 Security Features

### Authentication
- ✅ Email/password authentication
- ✅ Session management
- ✅ Role-based access control
- ✅ Protected routes

### File Upload Security
- ✅ S3 presigned URLs
- ✅ File type validation
- ✅ Size limits
- ✅ CORS protection

### Data Protection
- ✅ KYC document encryption
- ✅ Secure file storage
- ✅ Admin-only approval
- ✅ Audit logging

## 📝 Testing Checklist

### Seller Registration
- [ ] Can register as seller
- [ ] KYC documents upload successfully
- [ ] Geolocation works correctly
- [ ] Status set to PENDING after registration

### Seller Login
- [ ] Can login with seller credentials
- [ ] Redirected to seller dashboard
- [ ] Correct status message shown
- [ ] APPROVED sellers see full dashboard

### Product Management
- [ ] Can create new products
- [ ] Can upload product images
- [ ] Can edit products
- [ ] Can delete products
- [ ] Search and filter work

### Admin Approval
- [ ] Admin can view pending sellers
- [ ] Admin can approve sellers
- [ ] Admin can suspend sellers
- [ ] Status updates reflect immediately

## 🎓 Best Practices

### For Sellers
1. **Complete KYC:** Upload all required documents
2. **Accurate Location:** Use GPS for precise location
3. **Quality Images:** Upload clear product photos
4. **Detailed Descriptions:** Write comprehensive product info
5. **Competitive Pricing:** Research market prices
6. **Stock Management:** Keep inventory updated

### For Admins
1. **Quick Review:** Approve sellers within 24-48 hours
2. **Document Verification:** Check all KYC documents
3. **Fair Decisions:** Provide reasons for rejections
4. **Monitor Activity:** Track seller performance
5. **Support Sellers:** Help with onboarding

## 🆘 Troubleshooting

### "Your seller account is pending approval"
**Solution:** Wait for admin approval. Check email for updates.

### "Your seller account is suspended"
**Solution:** Contact support to resolve the issue.

### "Complete your seller registration"
**Solution:** Go to `/become-seller` and complete the form.

### Can't upload products
**Solution:** Ensure your seller status is APPROVED.

### Login redirects to home instead of seller dashboard
**Solution:** Check that your role is set to SELLER in the database.

## 📚 Related Documentation

- [Geolocation Implementation](./GEOLOCATION_TROUBLESHOOTING.md)
- [CORS Configuration](./scripts/CORS_SETUP_GUIDE.md)
- [Performance Optimization](./PERFORMANCE_OPTIMIZATION.md)
- [Admin Registration](./ADMIN_REGISTRATION.md)

## 🎉 Summary

The seller login and dashboard system is fully functional with:
- ✅ Seller registration with KYC
- ✅ Admin approval workflow
- ✅ Role-based authentication
- ✅ Status-based access control
- ✅ Complete product management
- ✅ Secure file uploads
- ✅ Geolocation integration

Sellers can now register, get approved, login, and start selling products on the platform!
