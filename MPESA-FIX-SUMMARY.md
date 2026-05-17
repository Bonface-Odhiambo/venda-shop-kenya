# M-Pesa "Invalid Access Token" - Complete Fix Guide

## 📊 Diagnostic Results

I ran a diagnostic test on your M-Pesa production setup. Here's what we found:

### ✅ What's Working
- **OAuth Token Generation**: Perfect ✅
- **Credentials**: Valid (Consumer Key: `28dKDuoxsw...`) ✅
- **Environment**: Production ✅
- **Shortcode**: 4157883 ✅
- **Network**: Can reach Safaricom API ✅

### ❌ What's NOT Working
- **STK Push API**: Returns "Invalid Access Token" (Error 404.001.03) ❌

### 🎯 Root Cause
Your production app in the Daraja portal does **NOT** have the "Lipa Na M-Pesa Online" API properly subscribed or activated.

This is a **Daraja portal configuration issue**, not a code issue. Your code is correct.

---

## 🔧 How to Fix (Step-by-Step)

### Step 1: Login to Daraja Portal
1. Go to: **https://developer.safaricom.co.ke**
2. Click "Login"
3. Enter your credentials

### Step 2: Find Your Production App
1. Click **"My Apps"** in the navigation
2. Look for the app with Consumer Key starting with: `28dKDuoxsw...`
3. Click on the app name to open it

### Step 3: Subscribe to "Lipa Na M-Pesa Online" API

Look for one of these sections (varies by portal version):
- "APIs" tab
- "Subscriptions" section  
- "Products" menu
- "API Subscriptions"

#### If "Lipa Na M-Pesa Online" is NOT in the list:
1. Find "Available APIs" or "Add API" button
2. Search for "Lipa Na M-Pesa Online" or "STK Push"
3. Click **"Subscribe"** or **"Add to App"**
4. Confirm the subscription
5. **Wait 5-10 minutes** for activation

#### If "Lipa Na M-Pesa Online" IS listed but shows "Inactive":
1. Click on the API name
2. Look for **"Activate"** or **"Enable"** button
3. Click to activate
4. **Wait 5-10 minutes**

#### If "Lipa Na M-Pesa Online" shows "Active":
- The subscription may be recent - **wait 15-30 minutes**
- OR you might be using credentials from a different app (see troubleshooting below)
- OR contact Safaricom support

### Step 4: Wait for Activation
⏰ **IMPORTANT**: After subscribing, you must wait **5-10 minutes** (sometimes up to 30 minutes) for Safaricom's backend to activate the API.

### Step 5: Verify the Fix

Run this diagnostic command:

```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

**Expected output when fixed:**
```
✅ OAuth Token Generated Successfully
✅ STK Push API Access Confirmed!
🎉 All tests passed!
```

**If still failing:**
```
❌ STK Push Failed
🔴 DIAGNOSIS: Invalid Access Token Error
```
→ Wait longer or check troubleshooting section below

### Step 6: Test on Live Site

Once the diagnostic passes:

1. Go to: **https://www.vendachain.com/checkout**
2. Add items to cart
3. Enter a real Kenyan phone number (254XXXXXXXXX)
4. Click **"Pay with M-Pesa"**
5. Check your phone for the STK Push prompt
6. Enter your M-Pesa PIN
7. Verify payment is confirmed and order is created

---

## 🚨 Troubleshooting

### Issue 1: Multiple Production Apps

You might have **multiple production apps** in your Daraja account. The credentials you're using might be from an app that doesn't have STK Push subscribed.

**Solution:**
1. In Daraja portal, check **all** your production apps
2. Find which one has "Lipa Na M-Pesa Online" subscribed and active
3. Get the Consumer Key and Secret from **that specific app**
4. Update your environment variables:
   ```env
   MPESA_CONSUMER_KEY=the_correct_consumer_key
   MPESA_CONSUMER_SECRET=the_correct_consumer_secret
   ```
5. Restart your server
6. Test again

### Issue 2: Waiting Time

Safaricom's backend can be slow to propagate API subscriptions.

**Solution:**
- Wait **15-30 minutes** after subscribing
- Try the diagnostic test every 5 minutes
- Don't spam the API (you might get rate-limited)

### Issue 3: Wrong Shortcode or Passkey

The shortcode and passkey must match the production app.

**Solution:**
1. In Daraja portal, go to your production app
2. Verify the shortcode: Should be `4157883`
3. Get the production passkey (usually in "Keys" or "Credentials" section)
4. Update your `.env`:
   ```env
   MPESA_SHORTCODE=4157883
   MPESA_PASSKEY=your_production_passkey
   ```
5. Restart server and test

### Issue 4: Credentials Have Extra Spaces

Sometimes copying credentials adds extra spaces or line breaks.

**Solution:**
1. Open your `.env` file
2. Check that credentials have no spaces before/after:
   ```env
   MPESA_CONSUMER_KEY=28dKDuoxsw...
   MPESA_CONSUMER_SECRET=abc123...
   ```
   NOT:
   ```env
   MPESA_CONSUMER_KEY= 28dKDuoxsw...
   MPESA_CONSUMER_SECRET=abc123... 
   ```
3. Save and restart server

---

## 📧 Contact Safaricom Support

If the issue persists after:
- ✅ Subscribing to the API
- ✅ Waiting 30+ minutes  
- ✅ Verifying all credentials
- ✅ Checking all production apps
- ✅ Running diagnostic multiple times

**Email:** apisupport@safaricom.co.ke

**Subject:** Invalid Access Token Error - Lipa Na M-Pesa Online API

**Email Template:**
```
Dear Safaricom API Support,

I am experiencing an "Invalid Access Token" error (404.001.03) when trying to use the Lipa Na M-Pesa Online API in production.

Details:
- Production App Consumer Key: 28dKDuoxsw... (first 10 characters)
- Business Shortcode: 4157883
- Environment: Production
- Error Code: 404.001.03
- Error Message: "Invalid Access Token"

I have confirmed:
✅ OAuth token generates successfully (expires in 3599 seconds)
✅ "Lipa Na M-Pesa Online" API is subscribed in Daraja portal
✅ API subscription shows "Active" status
✅ All credentials (Consumer Key, Secret, Shortcode, Passkey) are correct
✅ Waited 30+ minutes after subscription

The OAuth token works perfectly, but STK Push requests fail with the "Invalid Access Token" error.

Please investigate and assist in resolving this issue.

Thank you,
[Your Name]
[Your Business Name]
[Your Phone Number]
[Your Email]
```

**Response Time:** Usually 24-48 hours (business days)

---

## 🧪 Testing Tools

### 1. Diagnostic Test (Run Anytime)
```bash
pnpm tsx scripts/debug-mpesa-token.ts
```
This checks:
- OAuth token generation
- STK Push API access
- Identifies the exact issue

### 2. STK Push Test (After Fix)
```bash
pnpm tsx scripts/test-stk-push.ts
```
This sends a real STK Push to a phone number for testing.

---

## 📋 Quick Reference

### Your Current Configuration
```
Environment: production
API Base URL: https://api.safaricom.co.ke
Consumer Key: 28dKDuoxsw...
Shortcode: 4157883
```

### Required Action
1. **Subscribe to "Lipa Na M-Pesa Online" API** in Daraja portal
2. **Wait 5-10 minutes** for activation
3. **Run diagnostic test** to verify
4. **Test on live site**

### Files Created for You
- `scripts/debug-mpesa-token.ts` - Diagnostic test
- `scripts/test-stk-push.ts` - Manual STK Push test
- `FIX-MPESA-INVALID-TOKEN.md` - Detailed fix guide
- `QUICK-FIX-CHECKLIST.md` - Quick reference
- `MPESA-FIX-SUMMARY.md` - This file

---

## ✅ Success Indicators

You'll know it's working when:

1. **Diagnostic Test Shows:**
   ```
   ✅ OAuth Token Generated Successfully
   ✅ STK Push API Access Confirmed!
   🎉 All tests passed!
   ```

2. **Live Site Works:**
   - Customer clicks "Pay with M-Pesa"
   - STK Push appears on their phone
   - They enter PIN
   - Payment is confirmed
   - Order is created

3. **Server Logs Show:**
   ```
   🔐 Requesting OAuth token...
   ✅ OAuth token received
   STK Push Request: {...}
   STK Push Response: { ResponseCode: "0", ... }
   ```

---

## 🎯 Bottom Line

**The Issue:** Your production app doesn't have the STK Push API subscribed in Daraja portal.

**The Fix:** Subscribe to "Lipa Na M-Pesa Online" API in Daraja portal, wait 10 minutes, test.

**The Code:** Your code is correct. This is purely a Daraja portal configuration issue.

---

## 📚 Additional Resources

- **Daraja Portal:** https://developer.safaricom.co.ke
- **API Documentation:** https://developer.safaricom.co.ke/Documentation
- **M-Pesa Support:** apisupport@safaricom.co.ke
- **Business Portal:** https://org.ke.m-pesa.com/

---

**Need Help?** Run the diagnostic anytime:
```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

This will tell you exactly what's working and what needs to be fixed.
