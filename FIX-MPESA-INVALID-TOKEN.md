# Fix: M-Pesa "Invalid Access Token" Error

## 🔴 Problem Confirmed

Your diagnostic test shows:
- ✅ **OAuth token generation**: Working perfectly
- ✅ **Credentials**: Valid and correct
- ❌ **STK Push API**: Not accessible (404.001.03 error)

**Root Cause**: Your production app in Daraja portal does NOT have the "Lipa Na M-Pesa Online" API properly subscribed or activated.

---

## 🔧 Solution: Subscribe to Lipa Na M-Pesa Online API

### Step 1: Login to Daraja Portal

1. Go to: **https://developer.safaricom.co.ke**
2. Click **"Login"** (top right)
3. Enter your credentials
4. You should see the Daraja dashboard

### Step 2: Navigate to Your Production App

1. Click **"My Apps"** in the navigation menu
2. You should see a list of your apps
3. Find your **PRODUCTION** app (the one with Consumer Key starting with `28dKDuoxsw...`)
4. Click on the app name to open it

### Step 3: Check Current API Subscriptions

Look for one of these sections (varies by Daraja portal version):
- **"APIs"** tab
- **"Subscriptions"** section
- **"Products"** menu
- **"API Subscriptions"** link

You should see a list of APIs. Check if **"Lipa Na M-Pesa Online"** is listed.

### Step 4: Subscribe to Lipa Na M-Pesa Online

#### Option A: If "Lipa Na M-Pesa Online" is NOT listed

1. Look for **"Available APIs"** or **"Add API"** button
2. Find **"Lipa Na M-Pesa Online"** in the list
3. Click **"Subscribe"** or **"Add to App"**
4. Confirm the subscription
5. Wait 5-10 minutes for activation

#### Option B: If "Lipa Na M-Pesa Online" IS listed but shows "Inactive"

1. Click on the API name
2. Look for **"Activate"** or **"Enable"** button
3. Click to activate
4. Wait 5-10 minutes for activation

#### Option C: If "Lipa Na M-Pesa Online" shows "Active"

The API is already subscribed. The issue might be:
- Recent subscription (wait 10-15 minutes)
- Credentials mismatch (verify you're using the right app)
- Backend issue (contact Safaricom support)

### Step 5: Verify API Subscription

After subscribing, you should see:
- ✅ **"Lipa Na M-Pesa Online"** in your app's API list
- ✅ Status: **"Active"** or **"Subscribed"**
- ✅ You may receive a confirmation email

---

## ✅ Verification Steps

### Wait for Activation
**IMPORTANT**: After subscribing, wait **5-10 minutes** before testing.

### Test 1: Run Diagnostic Script

```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

**Expected Output**:
```
✅ OAuth Token Generated Successfully
✅ STK Push API Access Confirmed!
🎉 All tests passed!
```

### Test 2: Test from Your Live Site

1. Go to: **https://www.vendachain.com/checkout**
2. Add items to cart
3. Enter a real Kenyan phone number (254XXXXXXXXX)
4. Click **"Pay with M-Pesa"**
5. Check your phone for STK Push prompt
6. Enter M-Pesa PIN
7. Verify payment confirmation

---

## 🚨 If Still Not Working

### Check These Common Issues

#### 1. Wrong Production App
- Verify you're looking at the **correct production app**
- Consumer Key should start with: `28dKDuoxsw...`
- Don't confuse with sandbox app

#### 2. Credentials Mismatch
- Ensure `MPESA_CONSUMER_KEY` matches the app with STK Push subscribed
- Ensure `MPESA_CONSUMER_SECRET` is from the same app
- Check for extra spaces or line breaks in `.env`

#### 3. Recent Subscription
- If just subscribed, wait **15-30 minutes**
- Safaricom's backend may take time to propagate changes
- Try again after waiting

#### 4. Shortcode Issues
- Verify `MPESA_SHORTCODE=4157883` is correct
- This should match your Paybill/Till number
- Must be the same shortcode registered for Lipa Na M-Pesa

#### 5. Passkey Issues
- Verify `MPESA_PASSKEY` is from the production app
- Get it from Daraja portal → Your App → Keys section
- Should be a long alphanumeric string

---

## 📧 Contact Safaricom Support

If the issue persists after:
- ✅ Subscribing to the API
- ✅ Waiting 30 minutes
- ✅ Verifying all credentials
- ✅ Re-testing multiple times

**Email**: apisupport@safaricom.co.ke

**Subject**: "Invalid Access Token Error - STK Push API"

**Email Template**:
```
Dear Safaricom API Support,

I am experiencing an "Invalid Access Token" error (404.001.03) when trying to use the Lipa Na M-Pesa Online API.

Details:
- Production App Name: [Your App Name]
- Consumer Key: 28dKDuoxsw... (first 10 chars)
- Business Shortcode: 4157883
- Environment: Production
- Error: "Invalid Access Token" (404.001.03)

I have confirmed:
✅ OAuth token generates successfully
✅ "Lipa Na M-Pesa Online" API is subscribed and shows "Active"
✅ All credentials are correct
✅ Waited 30+ minutes after subscription

The OAuth token works, but STK Push requests fail with the error above.

Please assist in resolving this issue.

Thank you,
[Your Name]
[Your Phone Number]
```

**Response Time**: Usually 24-48 hours (business days)

---

## 🎯 Quick Reference

### Your Current Setup
```
Environment: production
Consumer Key: 28dKDuoxsw...
Shortcode: 4157883
API Base URL: https://api.safaricom.co.ke
```

### What's Working
- ✅ OAuth token generation
- ✅ Credentials are valid
- ✅ Network connectivity to Safaricom API

### What's NOT Working
- ❌ STK Push API access (404.001.03)
- ❌ "Lipa Na M-Pesa Online" not properly subscribed/activated

### Required Action
1. **Subscribe to "Lipa Na M-Pesa Online" API** in Daraja portal
2. **Wait 5-10 minutes** for activation
3. **Re-test** using the diagnostic script
4. **Deploy and test** on live site

---

## 📚 Additional Resources

- **Daraja Portal**: https://developer.safaricom.co.ke
- **API Documentation**: https://developer.safaricom.co.ke/Documentation
- **M-Pesa Support**: apisupport@safaricom.co.ke
- **Business Portal**: https://org.ke.m-pesa.com/

---

## ✨ After Successful Fix

Once the API is working, you should see:

1. **Diagnostic Script**:
   ```
   ✅ OAuth Token Generated Successfully
   ✅ STK Push API Access Confirmed!
   🎉 All tests passed!
   ```

2. **Live Site**:
   - STK Push appears on customer's phone
   - Customer can enter PIN
   - Payment is confirmed
   - Order is created in database

3. **Server Logs** (no errors):
   ```
   🔐 Requesting OAuth token...
   ✅ OAuth token received
   STK Push Request: {...}
   STK Push Response: { ResponseCode: "0", ... }
   ```

---

**Need Help?** Run the diagnostic script anytime:
```bash
pnpm tsx scripts/debug-mpesa-token.ts
```

This will tell you exactly what's working and what's not.
