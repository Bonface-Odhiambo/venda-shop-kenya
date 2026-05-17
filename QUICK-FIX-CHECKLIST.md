# M-Pesa "Invalid Access Token" - Quick Fix Checklist

## ✅ What We Know (From Diagnostic Test)

```
✅ OAuth Token: Working (generates successfully)
✅ Credentials: Valid (Consumer Key: 28dKDuoxsw...)
✅ Environment: Production
✅ Shortcode: 4157883
❌ STK Push: FAILING with "Invalid Access Token" (404.001.03)
```

## 🎯 The Problem

Your production app does **NOT** have the "Lipa Na M-Pesa Online" API subscribed or activated in the Daraja portal.

## 🔧 The Fix (5 Minutes)

### 1. Login to Daraja Portal
- Go to: https://developer.safaricom.co.ke
- Login with your credentials

### 2. Find Your Production App
- Click "My Apps"
- Find the app with Consumer Key: `28dKDuoxsw...`
- Click on it

### 3. Check API Subscriptions
Look for "Lipa Na M-Pesa Online" in:
- APIs tab
- Subscriptions section
- Products menu

### 4. Subscribe to the API

**If NOT listed:**
1. Find "Available APIs" or "Add API"
2. Search for "Lipa Na M-Pesa Online"
3. Click "Subscribe"
4. Wait 5-10 minutes

**If listed but INACTIVE:**
1. Click on the API
2. Click "Activate"
3. Wait 5-10 minutes

**If listed and ACTIVE:**
- Wait 15 minutes (may be propagating)
- OR contact support (see below)

### 5. Verify the Fix

After waiting, run this command:

```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

**Expected output:**
```
✅ OAuth Token Generated Successfully
✅ STK Push API Access Confirmed!
🎉 All tests passed!
```

### 6. Test on Live Site

1. Go to: https://www.vendachain.com/checkout
2. Add items to cart
3. Enter phone number: 254XXXXXXXXX
4. Click "Pay with M-Pesa"
5. Check phone for STK Push
6. Enter PIN
7. Verify payment works

## 🚨 Still Not Working?

### Double-Check These:

1. **Correct App?**
   - Consumer Key starts with `28dKDuoxsw...`
   - Not the sandbox app

2. **Waited Long Enough?**
   - Wait 15-30 minutes after subscribing
   - Safaricom's backend may be slow

3. **Credentials Match?**
   - Consumer Key and Secret from same app
   - App has STK Push subscribed

4. **Shortcode Correct?**
   - Should be: `4157883`
   - Matches your Paybill/Till number

## 📧 Contact Safaricom Support

If still failing after 30 minutes:

**Email:** apisupport@safaricom.co.ke

**Subject:** Invalid Access Token Error - STK Push API

**Message:**
```
Dear Safaricom API Support,

I am getting "Invalid Access Token" (404.001.03) when using the Lipa Na M-Pesa Online API.

Details:
- Consumer Key: 28dKDuoxsw... (first 10 chars)
- Shortcode: 4157883
- Environment: Production
- Error: Invalid Access Token (404.001.03)

I have:
✅ Subscribed to "Lipa Na M-Pesa Online" API
✅ API shows "Active" in Daraja portal
✅ OAuth token generates successfully
✅ Waited 30+ minutes

Please assist.

Thank you,
[Your Name]
[Your Phone]
```

## 📝 Alternative: Check if Using Wrong Credentials

There might be **multiple production apps** in your Daraja account. Make sure you're using credentials from the app that has STK Push subscribed.

### To Verify:

1. In Daraja portal, check **all** your production apps
2. Find which one has "Lipa Na M-Pesa Online" subscribed
3. Get the Consumer Key and Secret from **that specific app**
4. Update your `.env` file with those credentials
5. Restart your server
6. Test again

## ⚡ Quick Test Command

Run this anytime to check status:

```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

This will tell you exactly what's working and what's not.

---

**Bottom Line:** The API subscription is the issue. Fix that in Daraja portal, wait 10 minutes, and test again.
