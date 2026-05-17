# M-Pesa Integration Setup Guide

## Environment Variables

Add these to your `.env` file:

```env
# M-Pesa Sandbox Credentials
MPESA_CONSUMER_KEY=ObdNFNcNAGs8vLyd4YdB2gOvxlMRomGOAzkt2XiEkQeTQx6r
MPESA_CONSUMER_SECRET=pj7SD1DQOZIUtyPESDTKkIYokPAToe1PjJTzowCvYsSkD5MXuXr6cKY5U2xyYl3e
MPESA_ENVIRONMENT=sandbox

# Optional - Defaults will be used if not provided
MPESA_SHORTCODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919

# Your app URL (for callbacks)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## For Production

When ready for production, update these values:

```env
# M-Pesa Production Credentials
MPESA_CONSUMER_KEY=your_production_consumer_key
MPESA_CONSUMER_SECRET=your_production_consumer_secret
MPESA_ENVIRONMENT=production
MPESA_SHORTCODE=your_production_shortcode
MPESA_PASSKEY=your_production_passkey
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Testing with Sandbox

### Test Phone Numbers (Sandbox)
Use these test numbers for sandbox testing:
- **254708374149** - Success scenario
- **254711111111** - Insufficient funds
- **254722222222** - Invalid account
- **254733333333** - Timeout

### Test Flow
1. Go to checkout page
2. Enter a test phone number (e.g., 254708374149)
3. Enter amount
4. Click "Pay"
5. You'll receive an STK push prompt (in sandbox, it's simulated)
6. Enter PIN: **174379** (sandbox test PIN)
7. Payment will be processed

## API Endpoints

### 1. Initiate STK Push
**POST** `/api/mpesa/stk-push`

Request:
```json
{
  "phoneNumber": "254712345678",
  "amount": 100,
  "accountReference": "ORDER123",
  "transactionDesc": "Payment for Order #123"
}
```

Response (Success):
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

### 2. Query Payment Status
**POST** `/api/mpesa/query`

Request:
```json
{
  "checkoutRequestId": "ws_CO_191220191020363925"
}
```

Response (Success):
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

### 3. Callback Endpoint
**POST** `/api/mpesa/callback`

This endpoint receives payment confirmations from Safaricom. It's automatically called by M-Pesa when a payment is completed.

## Callback URL Setup

### For Local Development
You need to expose your local server to the internet for callbacks to work:

1. **Using ngrok** (recommended):
```bash
ngrok http 3000
```

2. Update your callback URL in the code or use the ngrok URL:
```
https://your-ngrok-url.ngrok.io/api/mpesa/callback
```

### For Production
Use your actual domain:
```
https://yourdomain.com/api/mpesa/callback
```

## Result Codes

Common M-Pesa result codes:
- **0** - Success
- **1** - Insufficient funds
- **1032** - Cancelled by user
- **1037** - Timeout (user didn't enter PIN)
- **2001** - Invalid initiator information

## Security Notes

1. **Never commit credentials** - Keep `.env` in `.gitignore`
2. **Use HTTPS in production** - M-Pesa requires secure callbacks
3. **Validate callbacks** - Verify callback authenticity in production
4. **Log transactions** - Keep audit trail of all payments
5. **Handle failures gracefully** - Implement retry logic and user notifications

## Troubleshooting

### "Failed to get access token"
- Check consumer key and secret are correct
- Verify environment (sandbox vs production)
- Check internet connection

### "Invalid phone number"
- Phone must be in format: 254XXXXXXXXX
- Remove spaces, dashes, or plus signs
- Use test numbers for sandbox

### "Callback not received"
- Verify callback URL is accessible from internet
- Check ngrok is running (for local dev)
- Look at server logs for callback data

### "STK Push not appearing on phone"
- In sandbox, it's simulated - check response
- For production, ensure phone number is M-Pesa registered
- Check if phone has network connectivity

## Next Steps

1. ✅ Add environment variables to `.env`
2. ✅ Restart your development server
3. ✅ Test with sandbox credentials
4. ✅ Verify callbacks are working
5. ⏳ Switch to production credentials when ready
6. ⏳ Register production callback URL with Safaricom

## Support

For M-Pesa API issues:
- Sandbox: https://developer.safaricom.co.ke
- Production: Contact Safaricom Business support
