# HMR Troubleshooting Guide

## Problem
Admin pages (seller management, delivery management, sales statistics, etc.) crash with HMR errors like:

```
Module [project]/node_modules/.pnpm/next@16.0.10.../jsx-dev-runtime.js was instantiated 
because it was required from module [...], but the module factory is not available. 
It might have been deleted in an HMR update.
```

## Root Cause
This is a known issue with Next.js 16's Turbopack Hot Module Replacement (HMR) system. When modules are updated during development, the HMR system can get into a corrupted state where:

1. Module factories are deleted during HMR updates
2. The `jsx-dev-runtime.js` module becomes unavailable
3. This cascades to crash client components across the admin panel

## Quick Fix

### Option 1: Use the Fix Script (Recommended)
```powershell
.\scripts\fix-hmr.ps1
pnpm dev
```

### Option 2: Manual Fix
```powershell
# Stop all Node.js processes
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force

# Clear the Next.js cache
Remove-Item -Path ".next" -Recurse -Force

# Restart the dev server
pnpm dev
```

## Permanent Solutions Implemented

### 1. Updated Next.js Configuration
Added more Radix UI components to `optimizePackageImports` in `next.config.ts`:
- `@radix-ui/react-separator`
- `@radix-ui/react-slot`

This helps Next.js better optimize these commonly used UI components and reduces HMR conflicts.

### 2. Clean Cache on Restart
The `.next` directory is now cleared before each dev server restart to ensure a clean state.

## Affected Pages
All admin pages that use client components:
- `/admin` - Dashboard
- `/admin/sellers` - Seller Management
- `/admin/delivery` - Delivery Management
- `/admin/statistics` - Sales Statistics
- `/admin/revenue` - Revenue & Profits
- `/admin/deals` - Deals Management
- `/admin/users` - User Data
- `/admin/settings` - Settings
- `/admin/product-categories` - Product Categories

## Prevention Tips

1. **Avoid rapid file changes**: Give the HMR system time to process changes
2. **Restart regularly**: If you're making extensive changes, restart the dev server periodically
3. **Use the fix script**: Keep the `fix-hmr.ps1` script handy for quick recovery
4. **Monitor console**: Watch for HMR warnings before they become errors

## When to Use the Fix

Use the fix script when you see:
- "Module factory is not available" errors
- "Digest: no digest" errors
- Admin pages crashing unexpectedly
- Components not rendering after code changes
- Blank pages in the admin panel

## Additional Notes

- This is a development-only issue and does not affect production builds
- The issue is more common with Turbopack (Next.js 16's default bundler)
- Clearing the cache is safe and will not affect your data or code
