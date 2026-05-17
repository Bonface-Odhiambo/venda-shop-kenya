# Geolocation Troubleshooting Guide

This guide helps users and developers troubleshoot location detection issues in the Venda Shop application.

## Common Issues & Solutions

### 1. "Location permission denied"

**Cause:** User blocked location access in browser

**Solutions:**

#### Chrome/Edge:
1. Click the lock icon (🔒) in the address bar
2. Find "Location" in the permissions list
3. Change from "Block" to "Allow"
4. Refresh the page and try again

#### Firefox:
1. Click the lock icon (🔒) in the address bar
2. Click "Connection secure" → "More information"
3. Go to "Permissions" tab
4. Find "Access Your Location"
5. Uncheck "Use Default" and select "Allow"
6. Refresh the page

#### Safari:
1. Go to Safari → Settings → Websites
2. Click "Location" in the left sidebar
3. Find your website and change to "Allow"
4. Refresh the page

### 2. "Location information is unavailable"

**Cause:** Device location services are disabled or GPS signal is weak

**Solutions:**

#### Windows:
1. Open Settings → Privacy & Security → Location
2. Enable "Location services"
3. Enable "Let apps access your location"
4. Restart browser

#### macOS:
1. Open System Settings → Privacy & Security → Location Services
2. Enable "Location Services"
3. Enable location access for your browser
4. Restart browser

#### Android:
1. Settings → Location → Turn ON
2. Settings → Apps → Browser → Permissions → Location → Allow
3. Restart browser

#### iOS:
1. Settings → Privacy → Location Services → ON
2. Settings → Safari → Location → While Using
3. Restart Safari

### 3. "Location request timed out"

**Cause:** GPS signal is weak or taking too long to acquire

**Solutions:**
- Move to an area with better GPS signal (near windows, outdoors)
- Ensure device has internet connection (helps with location accuracy)
- Wait a few seconds and try again
- Use manual location entry as fallback

### 4. HTTPS Requirement

**Important:** Geolocation API only works on:
- HTTPS websites (https://)
- localhost (http://localhost)

**For Development:**
- Use `https://localhost:3000` or deploy to a staging environment with HTTPS
- Or use manual location entry during local development

### 5. Browser Compatibility

**Supported Browsers:**
- ✅ Chrome 50+
- ✅ Firefox 55+
- ✅ Safari 10+
- ✅ Edge 79+
- ❌ Internet Explorer (not supported)

## Technical Details

### Geolocation Settings

The app uses these settings for location detection:

```javascript
{
  enableHighAccuracy: true,  // Use GPS if available
  timeout: 15000,            // Wait up to 15 seconds
  maximumAge: 0              // Don't use cached location
}
```

### Error Codes

| Code | Meaning | User Action |
|------|---------|-------------|
| 1 | PERMISSION_DENIED | Allow location in browser settings |
| 2 | POSITION_UNAVAILABLE | Enable device location services |
| 3 | TIMEOUT | Move to better GPS area or try again |

### Reverse Geocoding

The app uses BigDataCloud's free API to convert coordinates to location names:
- API: `https://api.bigdatacloud.net/data/reverse-geocode-client`
- No API key required
- Fallback: Shows coordinates if reverse geocoding fails

## For Developers

### Testing Geolocation

#### Chrome DevTools:
1. Open DevTools (F12)
2. Click the three dots (⋮) → More tools → Sensors
3. Select a location from the dropdown or enter custom coordinates
4. Test the "Use Current Location" button

#### Firefox DevTools:
1. Open DevTools (F12)
2. Press Shift+F2 to open Developer Toolbar
3. Type: `geo set <latitude> <longitude>`
4. Test the "Use Current Location" button

### Manual Testing Checklist

- [ ] Test with location permission allowed
- [ ] Test with location permission denied
- [ ] Test with location services disabled
- [ ] Test on HTTP (should fail with clear message)
- [ ] Test on HTTPS (should work)
- [ ] Test timeout scenario (disable GPS)
- [ ] Test reverse geocoding failure
- [ ] Test manual location entry fallback

### Debugging

Enable console logging to see detailed error information:

```javascript
console.log("Geolocation error:", error);
console.log("Error code:", error.code);
console.log("Error message:", error.message);
```

## User Instructions

### How to Use "Use Current Location"

1. **Click the button** - "Use Current Location"
2. **Allow permission** - When browser asks, click "Allow"
3. **Wait** - The app will detect your location (up to 15 seconds)
4. **Success** - Location name will appear automatically

### Manual Entry Alternative

If automatic detection fails:

1. **Enter location name** - Type your city or area
2. **Click "Search Location"** - App will find coordinates
3. **Or enter coordinates** - Manually input latitude/longitude

### Best Practices

- ✅ Use on HTTPS websites
- ✅ Enable location services on your device
- ✅ Allow browser location permission
- ✅ Be near a window or outdoors for better GPS
- ✅ Have internet connection active
- ❌ Don't use on HTTP (except localhost)
- ❌ Don't block location permission

## Support

If issues persist after trying these solutions:

1. **Check browser console** for error messages (F12)
2. **Try different browser** to isolate the issue
3. **Use manual entry** as a reliable fallback
4. **Contact support** with error details from console

## Privacy & Security

- Location data is only used for seller/delivery registration
- Location is stored in the database for order fulfillment
- No tracking or third-party sharing
- HTTPS ensures secure transmission
- User can always enter location manually
