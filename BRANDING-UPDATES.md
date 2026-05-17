# Branding Updates - Venda PWA

## Overview
Updated the PWA branding to display "Venda - Your One-Stop Shop" instead of "Venda Next" and replaced all Next.js default icons with custom Venda branding.

## Changes Made

### 1. PWA Manifest (`/public/manifest.json`)
**Before:**
```json
"name": "Venda Next"
```

**After:**
```json
"name": "Venda - Your One-Stop Shop"
```

**Impact:** When users install the PWA, it will appear as "Venda - Your One-Stop Shop" on their home screen and app drawer.

---

### 2. Favicon & App Icons

#### Generated Files:
- **`/app/favicon.ico`** (1.9KB, 32x32)
  - Custom Venda logo favicon
  - Displays in browser tabs
  
- **`/app/apple-icon.png`** (31KB, 180x180)
  - Apple touch icon for iOS devices
  - Shows on iOS home screen

#### Removed Files:
- ❌ `/public/next.svg` - Next.js logo (removed)
- ❌ `/public/vercel.svg` - Vercel logo (removed)

**Generation Script:** `/scripts/generate-favicon.js`
- Automatically converts `venda-logo.png` to favicon and apple-icon
- Can be re-run anytime: `node scripts/generate-favicon.js`

---

### 3. Service Worker Cache
**Updated:** Cache version bumped from `v1.6` to `v1.7`
- Forces clients to fetch updated manifest
- Ensures new branding is cached

---

### 4. Metadata (Already Correct)
The following were already using correct branding:
- Page title: "Venda - Your One-Stop Shop" ✅
- Apple web app title: "Venda" ✅
- Description: "Your one-stop shop for everything you need" ✅

---

## User Experience

### Desktop Installation
When users install the PWA on desktop (Chrome/Edge):
- **App Name:** Venda - Your One-Stop Shop
- **Icon:** Custom Venda logo (from icon-192.png)
- **Favicon:** Custom Venda logo (32x32)

### Mobile Installation (Android)
When users install on Android:
- **App Name:** Venda - Your One-Stop Shop
- **Short Name:** Venda
- **Icon:** Custom Venda logo with maskable variants
- **Splash Screen:** White background with Venda logo

### Mobile Installation (iOS)
When users add to home screen on iOS:
- **App Name:** Venda
- **Icon:** Custom Venda apple-icon (180x180)
- **Status Bar:** Default style

---

## Testing

### Verify Branding
1. **Browser Tab:** Check favicon shows Venda logo
2. **PWA Install:** Install app and verify name is "Venda - Your One-Stop Shop"
3. **Home Screen:** Verify icon shows Venda logo (not Next.js logo)
4. **App Info:** Check app details show correct name and description

### Clear Cache (If Needed)
If old branding persists:
```bash
# In browser DevTools Console
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(registration => registration.unregister())
})
caches.keys().then(keys => keys.forEach(key => caches.delete(key)))
```
Then hard refresh (Ctrl+Shift+R) and reinstall the PWA.

---

## File Structure

```
Venda Shop/
├── app/
│   ├── favicon.ico          ✅ Custom Venda favicon (32x32)
│   ├── apple-icon.png       ✅ Apple touch icon (180x180)
│   └── layout.tsx           ✅ Metadata configured
├── public/
│   ├── manifest.json        ✅ Updated with new name
│   ├── sw.js               ✅ Cache v1.7
│   ├── icon-192.png        ✅ PWA icon
│   ├── icon-512.png        ✅ PWA icon
│   ├── icon-192-maskable.png ✅ Maskable icon
│   ├── icon-512-maskable.png ✅ Maskable icon
│   ├── venda-logo.png      ✅ Source logo
│   ├── next.svg            ❌ REMOVED
│   └── vercel.svg          ❌ REMOVED
└── scripts/
    ├── generate-favicon.js  ✅ Favicon generator
    └── generate-pwa-icons.js ✅ PWA icons generator
```

---

## Regenerating Icons

If you update the logo (`/public/venda-logo.png`), regenerate all icons:

```bash
# Regenerate PWA icons (192x192, 512x512)
node scripts/generate-pwa-icons.js

# Regenerate favicon and apple-icon
node scripts/generate-favicon.js
```

Both scripts use the same source: `/public/venda-logo.png`

---

## Summary

✅ **PWA Name:** "Venda - Your One-Stop Shop"  
✅ **Favicon:** Custom Venda logo  
✅ **App Icons:** Custom Venda branding (all sizes)  
✅ **Apple Icons:** Custom Venda branding  
❌ **Next.js Icons:** Removed  
❌ **Vercel Icons:** Removed  

**Result:** Complete custom branding with no references to Next.js or Vercel.
