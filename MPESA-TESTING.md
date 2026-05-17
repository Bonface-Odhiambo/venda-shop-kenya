# M-Pesa Integration Testing Guide

## Quick Start

### 1. Environment Variables Already Added ✅

Your `.env` file already has the M-Pesa credentials configured.

### 2. Restart Your Server

```bash
pnpm dev
```

### 3. Important: Localhost Callback Limitation

**Note:** When testing on `localhost`, M-Pesa callbacks won't work because Safaricom cannot reach your local machine. This is normal and expected.

**Solution:** The integration uses **status polling** instead of callbacks for localhost testing. The frontend automatically queries the payment status every 2 seconds, so you'll still get payment confirmations without callbacks.

### 4. Test the Integration

## Test Scenarios

### Scenario 1: Successful Payment

1. Add items to cart
2. Go to checkout (`/checkout`)
3. Enter phone number: `254708374149`
4. Click "Pay"
5. **Expected Result:**
   - Toast: "Payment request sent! Check your phone..."
   - In sandbox, payment is auto-approved
   - Toast: "Payment confirmed! Your order has been placed."
   - Redirect to order success page

### Scenario 2: Insufficient Funds

1. Go to checkout
2. Enter phone number: `254711111111`
3. Click "Pay"
4. **Expected Result:**
   - STK push sent
   - Payment fails with "Insufficient funds" error

### Scenario 3: Invalid Account

1. Go to checkout
2. Enter phone number: `254722222222`
3. Click "Pay"
4. **Expected Result:**
   - Payment fails with "Invalid account" error

### Scenario 4: Timeout

1. Go to checkout
2. Enter phone number: `254733333333`
3. Click "Pay"
4. **Expected Result:**
   - STK push sent
   - After 60 seconds: "Payment timeout" error

### Scenario 5: User Cancellation

1. Go to checkout
2. Enter any test phone number
3. Click "Pay"
4. Cancel the M-Pesa prompt
5. **Expected Result:**
   - "Payment cancelled by user" error

## Testing with Postman/Thunder Client

### Test STK Push

**POST** `http://localhost:3000/api/mpesa/stk-push`

```json
{
  "phoneNumber": "254708374149",
  "amount": 100,
  "accountReference": "TEST123",
  "transactionDesc": "Test Payment"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Success. Request accepted for processing",
  "data": {
    "merchantRequestId": "29115-34620561-1",
    "checkoutRequestId": "ws_CO_191220191020363925"
  }
}
```

### Test Payment Query

**POST** `http://localhost:3000/api/mpesa/query`

```json
{
  "checkoutRequestId": "ws_CO_191220191020363925"
}
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "Payment completed successfully",
  "data": {
    "merchantRequestId": "29115-34620561-1",
    "checkoutRequestId": "ws_CO_191220191020363925",
    "resultCode": "0",
    "resultDesc": "The service request is processed successfully."
  }
}
```

## Sandbox Test Credentials

### Test Phone Numbers
- **254708374149** - Success
- **254711111111** - Insufficient funds
- **254722222222** - Invalid account
- **254733333333** - Timeout

### Test PIN
- **174379** (for sandbox STK push simulation)

### Default Shortcode
- **174379**

### Default Passkey
- **bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919**

## Monitoring & Debugging

### Check Server Logs

Watch your terminal for:
```
STK Push Request: { ... }
STK Push Response: { ... }
M-Pesa Callback Received: { ... }
```

### Common Issues

#### 1. "Failed to get access token"
**Cause:** Invalid consumer key/secret
**Fix:** Double-check credentials in `.env`

#### 2. "Invalid phone number"
**Cause:** Wrong format
**Fix:** Use format `254XXXXXXXXX` (no spaces, +, or -)

#### 3. "Callback not received"
**Cause:** Local server not accessible
**Fix:** 
- For local testing, callbacks won't work (use query endpoint instead)
- For production, use ngrok or deploy to public server

#### 4. "Bad Request Invalid Callback URL" (Localhost)
**Cause:** M-Pesa cannot reach localhost URLs
**Fix:** This is expected on localhost. The integration uses status polling instead of callbacks, so payments will still work. For production, deploy to a public URL or use ngrok.

#### 5. Environment variables not loading
**Cause:** Server not restarted
**Fix:** Restart dev server after adding `.env` variables

## Production Checklist

Before going live:

- [ ] Get production credentials from Safaricom
- [ ] Update `MPESA_ENVIRONMENT=production`
- [ ] Update `MPESA_CONSUMER_KEY` (production)
- [ ] Update `MPESA_CONSUMER_SECRET` (production)
- [ ] Update `MPESA_SHORTCODE` (your business shortcode)
- [ ] Update `MPESA_PASSKEY` (your production passkey)
- [ ] Update `NEXT_PUBLIC_APP_URL` (your domain)
- [ ] Register callback URL with Safaricom
- [ ] Test with real phone numbers
- [ ] Set up database logging for transactions
- [ ] Implement order management system
- [ ] Set up email/SMS notifications
- [ ] Add transaction reconciliation

## Flow Diagram

```
User clicks "Pay"
    ↓
Frontend calls /api/mpesa/stk-push
    ↓
Backend initiates STK Push with Safaricom
    ↓
User receives M-Pesa prompt on phone
    ↓
User enters PIN
    ↓
Frontend polls /api/mpesa/query
    ↓
Query returns payment status
    ↓
If successful: Order confirmed
If failed: Show error message
```

## Next Steps

1. ✅ Test in sandbox environment
2. ✅ Verify all test scenarios work
3. ✅ Check server logs for errors
4. ⏳ Integrate with order management
5. ⏳ Add database transaction logging
6. ⏳ Set up production credentials
7. ⏳ Deploy and test in production

## Support

- **Sandbox Issues:** https://developer.safaricom.co.ke
- **Production Support:** Safaricom Business Team
- **API Documentation:** https://developer.safaricom.co.ke/APIs/MpesaExpressSimulate
