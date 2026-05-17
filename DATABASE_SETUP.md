# Database Setup Guide

## ✅ Database Status

The database has been successfully set up with all required tables and seed data.

### Tables Created

**User Management:**
- `user` - User accounts
- `session` - User sessions
- `account` - OAuth accounts
- `verification` - Email verification tokens

**Products & Categories:**
- `product_category` - Product categories
- `Product` - Product listings
- `File` - Product images and documents

**Orders & Transactions:**
- `order` - Customer orders
- `order_item` - Items in orders
- `Transaction` - Payment transactions
- `OrderHistoryItem` - Order status history

**Locations:**
- `SellerLocation` - Seller business locations
- `DeliveryPersonLocation` - Delivery person service areas

**Settings & Configuration:**
- `GlobalSettings` - Platform-wide settings (commission, wholesale threshold)
- `DeliverySettings` - Shipping cost configuration (weight, volume, distance pricing)
- `Commission` - Commission percentages

**Deal Requests:**
- `deal_request` - Wholesale deal requests

### New Fields Added (Shipping System)

The `Product` table now includes:
- `weight` (Float, nullable) - Product weight in kg
- `volume` (Float, nullable) - Product volume in m³
- `isFragile` (Boolean, default: false) - Whether item requires special handling

## 🔧 Setup Commands Run

```bash
# 1. Push schema to database
npx prisma db push

# 2. Run seed data
npx prisma db seed

# 3. Generate Prisma client
npx prisma generate
```

## 📊 Seed Data

The seed script (`prisma/seed.js`) populates:
- Sample product categories
- Default global settings
- Default delivery settings
- Sample data for testing

## 🚀 Next Steps

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Access the application:**
   - Main site: http://localhost:3000
   - Admin panel: http://localhost:3000/admin

3. **Configure delivery settings:**
   - Navigate to `/admin/settings`
   - Set up weight, volume, and distance-based pricing
   - Configure fragile item multipliers

4. **Test the shipping system:**
   - Create a product with delivery metrics
   - Add it to cart
   - Verify shipping cost is calculated dynamically

## 🔍 Database Inspection

To view and manage database data:

```bash
# Open Prisma Studio (visual database explorer)
npx prisma studio
```

This opens an interactive UI where you can:
- View all tables and records
- Create/edit/delete data
- Test queries

## 📝 Important Notes

- Database is PostgreSQL (Neon)
- All migrations are applied
- Seed data is loaded
- Prisma client is generated
- Ready for development and testing

## 🆘 Troubleshooting

### If you see "table does not exist" error:
```bash
# Ensure database is in sync
npx prisma db push

# If that doesn't work, reset and reseed
npx prisma migrate reset --force
```

### If Prisma client is out of sync:
```bash
# Regenerate Prisma client
npx prisma generate
```

### To view database schema:
```bash
# Open Prisma Studio
npx prisma studio
```

## ✨ You're All Set!

The database is ready for the dynamic shipping cost system and all other features.
