# Dynamic Shipping Costs - Quick Reference Guide

## 🎯 What Changed

### Before
- Hardcoded shipping cost: **Kshs 5** for all products
- No consideration for product size, weight, or fragility

### After
- **Dynamic shipping costs** based on:
  - Product weight (kg)
  - Product volume (m³)
  - Fragility status
  - Admin-configured pricing rules

---

## 📋 Files Modified/Created

### New Files
| File | Purpose |
|------|---------|
| `lib/shipping-calculator.ts` | Core shipping calculation logic |
| `app/api/settings/route.ts` | Fetch delivery settings |
| `app/api/shipping-cost/route.ts` | Calculate shipping for cart items |

### Modified Files
| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Added `weight`, `volume`, `isFragile` to Product model |
| `app/(non-admin)/products/new/page.tsx` | Added delivery metrics form fields |
| `app/api/products/route.ts` | Updated to accept and store delivery metrics |
| `app/(non-admin)/cart/page.tsx` | Replaced hardcoded shipping with dynamic calculation |

---

## 🔧 How It Works

### 1. Seller Uploads Product
```
Product Form → Delivery Metrics (weight, volume, fragile) → Database
```

### 2. Customer Adds to Cart
```
Cart Page → Fetch /api/shipping-cost → Calculate based on metrics → Display cost
```

### 3. Shipping Cost Calculation
```
Three pricing tiers (weight, volume, distance) → Take MAX → Apply fragile multiplier
```

---

## 📊 Pricing Formula

### Weight-Based
```
Cost = BaseFee + (Weight - BaseWeight) × PerKgCost
If Fragile: Cost × FragileMultiplier
```

### Volume-Based
```
Cost = BaseFee + (Volume - BaseVolume) × PerM3Cost
If Fragile: Cost × FragileMultiplier
```

### Distance-Based
```
Cost = BaseFee + (Distance - BaseDistance) × PerKmCost
If Fragile: Cost × FragileMultiplier
```

### Final Cost
```
ShippingCost = MAX(WeightCost, VolumeCost, DistanceCost)
```

---

## ⚙️ Admin Configuration

Navigate to `/admin/settings` to configure:

### Weight-Based Pricing
- Base Weight (kg)
- Base Fee (KSh)
- Additional per kg (KSh)
- Fragile Multiplier

### Volume-Based Pricing
- Base Volume (m³)
- Base Fee (KSh)
- Additional per m³ (KSh)
- Fragile Multiplier

### Distance-Based Pricing
- Base Distance (km)
- Base Fee (KSh)
- Additional per km (KSh)
- Fragile Multiplier

---

## 🧪 Testing

### Quick Test
1. Go to `/admin/settings` and configure pricing
2. Go to `/products/new` and create a product with weight/volume
3. Add product to cart
4. Verify shipping cost is calculated (not hardcoded 5)

### API Test
```bash
curl -X POST http://localhost:3000/api/shipping-cost \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"weight": 2.5, "volume": 0.05, "isFragile": false}
    ]
  }'
```

---

## 🔄 Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                      SELLER SIDE                             │
├─────────────────────────────────────────────────────────────┤
│ Product Form (new/edit)                                     │
│  ├─ Name, Description, Price, Category                      │
│  ├─ Weight (kg) ← NEW                                        │
│  ├─ Volume (m³) ← NEW                                        │
│  └─ Fragile Item ← NEW                                       │
│         ↓                                                     │
│  POST /api/products                                          │
│         ↓                                                     │
│  Database (Product table with metrics)                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      CUSTOMER SIDE                           │
├─────────────────────────────────────────────────────────────┤
│ Cart Page                                                    │
│  ├─ Fetch cart items from local storage                      │
│  ├─ Extract weight, volume, isFragile from each item         │
│  │         ↓                                                  │
│  │  POST /api/shipping-cost                                  │
│  │         ↓                                                  │
│  │  lib/shipping-calculator.ts                               │
│  │    ├─ Fetch DeliverySettings from DB                      │
│  │    ├─ Calculate weight-based cost                         │
│  │    ├─ Calculate volume-based cost                         │
│  │    ├─ Calculate distance-based cost                       │
│  │    └─ Return MAX(all costs)                               │
│  │         ↓                                                  │
│  └─ Display shipping cost in cart                            │
│         ↓                                                     │
│  Checkout Page                                               │
│  └─ Shipping cost included in total                          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      ADMIN SIDE                              │
├─────────────────────────────────────────────────────────────┤
│ Admin Settings Page (/admin/settings)                        │
│  ├─ Weight-based pricing config                              │
│  ├─ Volume-based pricing config                              │
│  ├─ Distance-based pricing config                            │
│  └─ Save to DeliverySettings table                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚨 Error Handling

If shipping calculation fails:
1. Try to fetch `defaultTransportCost` from GlobalSettings
2. If that fails, use hardcoded default: **200 KSh**
3. Error logged to console for debugging

---

## 📝 Key Features

✅ **Dynamic Calculation** - Updates when cart changes
✅ **Three Pricing Tiers** - Weight, volume, distance
✅ **Fragile Handling** - Automatic multiplier application
✅ **Admin Control** - Fully configurable pricing
✅ **Fallback System** - Graceful degradation
✅ **Real-time Updates** - Cart total updates immediately
✅ **Seller Input** - Required metrics during product upload

---

## 🔗 Related Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/settings` | GET | Fetch delivery and global settings |
| `/api/shipping-cost` | POST | Calculate shipping for cart items |
| `/api/products` | POST | Create product with metrics |
| `/admin/settings` | GET/POST | Admin settings page |

---

## 💡 Example Scenarios

### Scenario 1: Light Item
- Weight: 0.5 kg
- Volume: 0.01 m³
- Fragile: No
- **Result:** Lowest cost among weight/volume/distance tiers

### Scenario 2: Heavy Item
- Weight: 5 kg
- Volume: 0.02 m³
- Fragile: No
- **Result:** Weight-based cost likely highest

### Scenario 3: Bulky Item
- Weight: 1 kg
- Volume: 0.5 m³
- Fragile: No
- **Result:** Volume-based cost likely highest

### Scenario 4: Fragile Item
- Weight: 2 kg
- Volume: 0.1 m³
- Fragile: Yes
- **Result:** All costs multiplied by fragile multiplier

---

## 🎓 For Developers

### Adding New Pricing Tier
1. Add field to `DeliverySettings` in `schema.prisma`
2. Add calculation function in `lib/shipping-calculator.ts`
3. Update admin form in `app/admin/_components/admin-settings.tsx`
4. Include in final cost calculation

### Modifying Calculation Logic
Edit `lib/shipping-calculator.ts`:
- `calculateWeightBasedCost()` - Weight logic
- `calculateVolumeBasedCost()` - Volume logic
- `calculateDistanceBasedCost()` - Distance logic
- `calculateAllCosts()` - Final aggregation

---

## ✨ Benefits

**For Users:**
- Fair pricing based on actual product characteristics
- Transparent shipping costs
- No surprise charges

**For Business:**
- Better cost recovery
- Reduced shipping losses
- Incentive for sellers to provide accurate metrics

**For Sellers:**
- Clear guidelines on required metrics
- Accurate cost predictions
- Competitive advantage for optimized products

---

## 📞 Support

For issues or questions:
1. Check browser console for errors
2. Verify admin settings are configured
3. Ensure products have delivery metrics
4. Check `/api/shipping-cost` endpoint directly
