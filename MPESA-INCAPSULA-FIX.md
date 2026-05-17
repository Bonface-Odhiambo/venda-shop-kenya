# M-Pesa Incapsula Blocking Issue - Solutions

## The Problem

Safaricom's M-Pesa sandbox API uses **Incapsula DDoS protection** which is blocking requests from your IP address (41.90.228.71). This manifests as:

```
Failed to get access token: <html>...Incapsula incident ID...
```

## Why This Happens

1. **Rate Limiting** - Too many requests in short time
2. **IP Blocking** - Your IP might be flagged
3. **Geographic Restrictions** - Some regions are blocked
4. **Bot Detection** - Missing browser-like headers

## Solutions (Try in Order)

### Solution 1: Wait and Retry ⏱️

**Easiest:** Wait 15-30 minutes before trying again. Incapsula blocks are often temporary.

```bash
# Wait 30 minutes, then restart server
pnpm dev
```

### Solution 2: Use a VPN 🌐

**Recommended:** Connect to a VPN with a Kenyan IP address, then test again.

1. Connect to VPN (preferably Kenya)
2. Restart your server
3. Try the payment again

### Solution 3: Use Postman (Desktop App) 🔧

The Postman desktop app often bypasses Incapsula better than browser/Node.js:

1. Download Postman Desktop
2. Test the OAuth endpoint directly:

**Request:**
```
GET https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
Authorization: Basic <base64_encoded_credentials>
```

**Base64 Credentials:**
```javascript
// Consumer Key: ObdNFNcNAGs8vLyd4YdB2gOvxlMRomGOAzkt2XiEkQeTQx6r
// Consumer Secret: pj7SD1DQOZIUtyPESDTKkIYokPAToe1PjJTzowCvYsSkD5MXuXr6cKY5U2xyYl3e
// Base64: T2JkTkZOY05BR3M4dkx5ZDRZZEIyZ092eGxNUm9tR09Bemt0MlhpRWtRZVRReDZyOnBqN1NEMURRT1pJVXR5UEVTRFRLa0lZb2tQQVRvZTFQakpUem93Q3ZZc1NrRDVNWHVYcjZjS1k1VTJ4eVlsM2U=
```

### Solution 4: Use a Proxy Service 🔄

Route requests through a proxy that Safaricom trusts:

```typescript
// In lib/mpesa.ts, add proxy configuration
const response = await fetch(url, {
  // ... other options
  agent: new HttpsProxyAgent('http://your-proxy-url:port')
});
```

### Solution 5: Contact Safaricom Support 📞

If the issue persists:

1. Email: apisupport@safaricom.co.ke
2. Explain you're getting Incapsula blocks
3. Provide your IP: 41.90.228.71
4. Request IP whitelisting

### Solution 6: Deploy to Production Server 🚀

**Best Long-term Solution:** Deploy your app to a cloud server (Vercel, Railway, etc.) and test from there.

Cloud providers often have better IP reputation with Safaricom's systems.

## Temporary Workaround: Mock Mode

While waiting for the issue to resolve, you can enable mock mode for testing:

<function_calls>
<invoke name="run_command">
<parameter name="CommandLine">@"

# Enable mock mode for M-Pesa (temporary)
MPESA_MOCK_MODE=true
"@ | Add-Content -Path ".env"
