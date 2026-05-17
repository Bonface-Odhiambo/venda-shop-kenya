# 🚨 M-Pesa Production Issue - Action Required

## Current Status

✅ **OAuth Token**: Working correctly
❌ **STK Push**: Failing with "Invalid Access Token"

## The Problem

Your production M-Pesa app credentials are valid and generating OAuth tokens successfully, but the **STK Push API is not subscribed** or **not activated** for your production app in the Daraja portal.

## Quick Fix (5 minutes)

### Step 1: Login to Daraja Portal
Go to: https://developer.safaricom.co.ke

### Step 2: Check Your Production App
1. Navigate to "My Apps"
2. Select your **Production** app
3. Look for "APIs" or "Subscriptions" section

### Step 3: Subscribe to Lipa Na M-Pesa Online
1. Find "Lipa Na M-Pesa Online" or "STK Push" API
2. Click "Subscribe" or "Add to App"
3. Confirm the subscription
4. Wait 5-10 minutes for activation

### Step 4: Test Again
1. Restart your dev server: `pnpm dev`
2. Try making a payment
3. Should work now! 🎉

## What's Happening

```
Your Request Flow:
1. Request OAuth Token ✅ (Working - Token generated)
2. Use Token for STK Push ❌ (Failing - API not subscribed)
```

The error "Invalid Access Token" is misleading - the token is actually valid, but your app doesn't have permission to use the STK Push API.

## Alternative: Use Sandbox While Waiting

If you need to test immediately while waiting for production activation:

1. **Switch to sandbox in `.env`**:
   ```env
   MPESA_ENVIRONMENT=sandbox
   ```

2. **Use sandbox credentials**:
   ```env
   MPESA_CONSUMER_KEY=your_sandbox_key
   MPESA_CONSUMER_SECRET=your_sandbox_secret
   MPESA_SHORTCODE=174379
   MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
   ```

3. **Test with sandbox test numbers**:
   - Phone: 254708374149
   - Amount: Any amount
   - Auto-approved in sandbox

4. **Switch back to production** once API is activated

## Need Help?

**Safaricom M-Pesa Support**
- Email: apisupport@safaricom.co.ke
- Include: Your app name, Consumer Key (first 10 chars), error message

**Detailed Troubleshooting**
- See: `MPESA-PRODUCTION-TROUBLESHOOTING.md`

---

**Summary**: Your credentials are correct, you just need to subscribe to the STK Push API in Daraja portal! ✨
