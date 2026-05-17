# M-Pesa Production Troubleshooting Guide

## Error: "Invalid Access Token" (404.001.03)

### Symptoms
- OAuth token generates successfully ✅
- Token expires in 3599 seconds ✅
- STK Push fails with "Invalid Access Token" ❌

### Root Cause
This error occurs when the **OAuth token is valid** but your production app **doesn't have permission** to use the Lipa Na M-Pesa Online (STK Push) API.

### Solution

#### Step 1: Verify API Subscription in Daraja Portal

1. **Login to Daraja Portal**
   - Go to: https://developer.safaricom.co.ke
   - Login with your credentials

2. **Check Your Production App**
   - Navigate to "My Apps"
   - Select your **Production** app (not sandbox)

3. **Verify API Subscriptions**
   - Look for "APIs" or "Subscriptions" section
   - Ensure **"Lipa Na M-Pesa Online"** is listed
   - Status should be "Active" or "Subscribed"

#### Step 2: Subscribe to Lipa Na M-Pesa Online API

If the API is not subscribed:

1. **Go to APIs Section**
   - In Daraja portal, find "APIs" or "Available APIs"

2. **Find Lipa Na M-Pesa Online**
   - Look for "Lipa Na M-Pesa Online" or "STK Push"

3. **Subscribe**
   - Click "Subscribe" or "Add to App"
   - Select your production app
   - Confirm subscription

4. **Wait for Activation**
   - Subscription may take a few minutes to activate
   - You might receive an email confirmation

#### Step 3: Verify Credentials Match

Ensure you're using the correct credentials:

1. **Consumer Key & Secret**
   - Must be from the **production app** (not sandbox)
   - Must be from the app that has STK Push subscribed

2. **Shortcode (Business Number)**
   - Must be your actual Paybill or Till Number
   - Must match the number registered for Lipa Na M-Pesa

3. **Passkey**
   - Must be the production passkey
   - Get it from Daraja portal under your production app

#### Step 4: Contact Safaricom Support

If the issue persists after subscribing:

**Email**: apisupport@safaricom.co.ke

**Include in your email**:
- Your production app name
- Consumer Key (first 10 characters only)
- Business Shortcode
- Error message: "Invalid Access Token (404.001.03)"
- Mention: "STK Push API subscription is active but getting invalid token error"

**Response Time**: Usually 24-48 hours

## Common Production Issues

### Issue 1: Wrong Environment Credentials

**Problem**: Using sandbox credentials in production environment

**Solution**:
```env
# Make sure these are PRODUCTION credentials
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=your_PRODUCTION_consumer_key
MPESA_CONSUMER_SECRET=your_PRODUCTION_consumer_secret
MPESA_SHORTCODE=your_PRODUCTION_paybill
MPESA_PASSKEY=your_PRODUCTION_passkey
```

### Issue 2: API Not Activated

**Problem**: API subscription pending activation

**Solution**:
- Wait 5-10 minutes after subscribing
- Check email for activation confirmation
- Try generating new credentials in Daraja portal

### Issue 3: Shortcode Mismatch

**Problem**: Using wrong business shortcode

**Solution**:
- Verify shortcode in M-Pesa Business Portal
- Ensure it matches the one in Daraja portal
- Must be the same shortcode used for Lipa Na M-Pesa registration

### Issue 4: Callback URL Not Registered

**Problem**: Callback URL not whitelisted (causes different error)

**Solution**:
- Register callback URL in Daraja portal
- Format: `https://yourdomain.com/api/mpesa/callback`
- Must be HTTPS in production

## Verification Checklist

Before contacting support, verify:

- [ ] Using production credentials (not sandbox)
- [ ] Production app has "Lipa Na M-Pesa Online" subscribed
- [ ] Subscription status is "Active"
- [ ] Consumer Key and Secret are correct
- [ ] Shortcode matches your Paybill/Till number
- [ ] Passkey is from production app
- [ ] Environment variable `MPESA_ENVIRONMENT=production`
- [ ] Waited at least 10 minutes after subscribing to API

## Testing After Fix

Once the API is properly subscribed:

1. **Restart your development server**
   ```bash
   # Stop current server (Ctrl+C)
   pnpm dev
   ```

2. **Test with small amount**
   - Go to checkout
   - Use KES 10 for testing
   - Enter your phone number
   - Click "Pay with M-Pesa"

3. **Expected Result**
   - STK Push appears on your phone
   - Enter M-Pesa PIN
   - Payment confirmed
   - Order created

## Alternative: Use Sandbox First

If you can't get production working immediately:

1. **Switch back to sandbox**
   ```env
   MPESA_ENVIRONMENT=sandbox
   MPESA_CONSUMER_KEY=your_sandbox_key
   MPESA_CONSUMER_SECRET=your_sandbox_secret
   ```

2. **Test the flow in sandbox**
   - Verify everything works
   - Test with sandbox test numbers

3. **Then switch to production**
   - Once sandbox works, switch to production
   - This confirms the code is correct

## Error Code Reference

| Error Code | Meaning | Solution |
|------------|---------|----------|
| 404.001.03 | Invalid Access Token | API not subscribed or wrong credentials |
| 401 | Unauthorized | Wrong Consumer Key/Secret |
| 400 | Bad Request | Invalid payload (check shortcode, phone number) |
| 500.001.1001 | Insufficient Balance | Paybill has no funds (for C2B) |

## Success Indicators

Your production setup is working when:

✅ OAuth token generates successfully
✅ STK Push request succeeds (no 404.001.03 error)
✅ STK Push appears on phone
✅ User can enter PIN
✅ Payment is confirmed
✅ Order is created in database

## Next Steps After Resolution

1. **Test thoroughly**
   - Multiple transactions
   - Different amounts
   - Different phone numbers

2. **Monitor for issues**
   - Check server logs
   - Monitor callback responses
   - Track failed transactions

3. **Set up alerts**
   - Email notifications for failed payments
   - Logging for all M-Pesa errors
   - Dashboard for transaction monitoring

---

**Need Help?**
- Safaricom Support: apisupport@safaricom.co.ke
- Daraja Portal: https://developer.safaricom.co.ke
- Documentation: https://developer.safaricom.co.ke/Documentation
