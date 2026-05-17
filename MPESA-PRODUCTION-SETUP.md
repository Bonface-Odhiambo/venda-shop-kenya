# M-Pesa Production Setup Guide

This guide will help you transition from M-Pesa sandbox to production environment.

## Prerequisites

✅ M-Pesa Daraja API production credentials from Safaricom
✅ Live Paybill or Till Number
✅ Production domain with HTTPS (required for callbacks)
✅ Verified business account

## Step 1: Update Environment Variables

You've already updated your `.env` file with production credentials. Ensure you have:

```env
# M-Pesa Production Configuration
MPESA_ENVIRONMENT=production
MPESA_CONSUMER_KEY=your_production_consumer_key
MPESA_CONSUMER_SECRET=your_production_consumer_secret
MPESA_SHORTCODE=your_production_paybill_or_till_number
MPESA_PASSKEY=your_production_passkey

# Optional: Disable mock mode for production
MPESA_MOCK_MODE=false

# IMPORTANT: Set your production app URL
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

## Step 2: Key Differences Between Sandbox and Production

### API Endpoints
- **Sandbox**: `https://sandbox.safaricom.co.ke`
- **Production**: `https://api.safaricom.co.ke`

The code automatically switches based on `MPESA_ENVIRONMENT`.

### Callback URL Requirements

**Production requires a publicly accessible HTTPS URL for callbacks.**

#### Current Callback URL
```
https://yourdomain.com/api/mpesa/callback
```

#### Important Notes:
1. **Must be HTTPS** - HTTP is not allowed in production
2. **Must be publicly accessible** - Safaricom servers need to reach it
3. **Must be whitelisted** - Register your callback URL in Daraja portal

## Step 3: Register Callback URLs in Daraja Portal

1. **Login to Daraja Portal**: https://developer.safaricom.co.ke
2. **Go to your Production App**
3. **Navigate to Settings/Configuration**
4. **Register Callback URLs**:
   - Validation URL: `https://yourdomain.com/api/mpesa/callback`
   - Confirmation URL: `https://yourdomain.com/api/mpesa/callback`
   - Result URL: `https://yourdomain.com/api/mpesa/callback`

## Step 4: Production Testing Checklist

### Before Going Live

- [ ] Updated `.env` with production credentials
- [ ] Set `MPESA_ENVIRONMENT=production`
- [ ] Set `NEXT_PUBLIC_APP_URL` to your production domain
- [ ] Deployed app to production server with HTTPS
- [ ] Registered callback URLs in Daraja portal
- [ ] Tested with small amount (e.g., KES 10)
- [ ] Verified callback is received
- [ ] Verified order is created in database
- [ ] Tested payment confirmation flow

### Test Transaction

1. **Go to checkout page**
2. **Enter a real Kenyan phone number** (254XXXXXXXXX)
3. **Use a small amount** (e.g., KES 10-50 for testing)
4. **Click "Pay with M-Pesa"**
5. **Check your phone for STK Push prompt**
6. **Enter M-Pesa PIN**
7. **Verify payment confirmation**
8. **Check order is created**

## Step 5: Production Deployment

### Environment Setup

Ensure your production environment has:

```env
# Production Environment Variables
NODE_ENV=production
MPESA_ENVIRONMENT=production
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### Deployment Platforms

#### Vercel
1. Add environment variables in Vercel dashboard
2. Deploy: `vercel --prod`
3. Callback URL: `https://your-app.vercel.app/api/mpesa/callback`

#### Railway/Render
1. Add environment variables in platform settings
2. Deploy via GitHub integration
3. Callback URL: `https://your-app.railway.app/api/mpesa/callback`

#### Custom VPS (DigitalOcean, AWS, etc.)
1. Set up HTTPS with Let's Encrypt/Certbot
2. Configure environment variables
3. Use PM2 or similar for process management
4. Callback URL: `https://yourdomain.com/api/mpesa/callback`

## Step 6: Monitoring and Logs

### Check M-Pesa Transactions

Monitor your transactions in:
1. **Daraja Portal**: View API call logs
2. **M-Pesa Business Portal**: View actual transactions
3. **Your Database**: Check `Transaction` and `Order` tables

### Server Logs

Check your server logs for:
- STK Push requests
- Callback responses
- Payment confirmations
- Errors

```bash
# View logs (if using PM2)
pm2 logs

# View Next.js logs
npm run start
```

## Step 7: Security Best Practices

### Protect Your Credentials

✅ **Never commit `.env` to Git**
✅ **Use environment variables in production**
✅ **Rotate credentials periodically**
✅ **Monitor for suspicious activity**

### Validate Callbacks

The callback endpoint validates:
- Request signature (if implemented)
- Transaction status
- Amount matches order
- User authentication

## Step 8: Error Handling

### Common Production Issues

#### 1. Callback Not Received
**Cause**: URL not publicly accessible or not HTTPS
**Solution**: 
- Verify domain is accessible from internet
- Ensure HTTPS is properly configured
- Check firewall settings

#### 2. Invalid Credentials
**Cause**: Wrong consumer key/secret
**Solution**: 
- Verify credentials in Daraja portal
- Ensure no extra spaces in `.env`
- Check environment is set to "production"

#### 3. Transaction Timeout
**Cause**: User didn't complete payment
**Solution**: 
- Already handled with polling mechanism
- User sees timeout message after 60 seconds

#### 4. Amount Mismatch
**Cause**: Decimal amounts not supported
**Solution**: 
- Code already rounds amounts: `Math.ceil(amount)`
- M-Pesa only accepts integers

## Step 9: Go Live Checklist

### Final Verification

- [ ] All environment variables set correctly
- [ ] App deployed to production with HTTPS
- [ ] Callback URLs registered in Daraja
- [ ] Test transaction completed successfully
- [ ] Order creation working
- [ ] Payment confirmation working
- [ ] Email notifications working (if implemented)
- [ ] Error handling tested
- [ ] Monitoring set up
- [ ] Backup plan in place

### Launch

1. **Announce to users** that M-Pesa payments are live
2. **Monitor first transactions** closely
3. **Be ready to rollback** if issues occur
4. **Keep sandbox credentials** for testing

## Step 10: Ongoing Maintenance

### Regular Tasks

- **Daily**: Monitor transactions and errors
- **Weekly**: Check callback success rate
- **Monthly**: Review transaction volumes
- **Quarterly**: Rotate API credentials

### Support

If you encounter issues:
1. **Check Daraja Portal** for API status
2. **Review server logs** for errors
3. **Contact Safaricom Support**: apisupport@safaricom.co.ke
4. **Check documentation**: https://developer.safaricom.co.ke

## Troubleshooting

### Test Production Credentials

Run this to verify your credentials work:

```bash
# Test OAuth token generation
curl -X GET "https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials" \
  -H "Authorization: Basic $(echo -n 'CONSUMER_KEY:CONSUMER_SECRET' | base64)"
```

### Verify Callback URL

Test your callback endpoint:

```bash
curl -X POST "https://yourdomain.com/api/mpesa/callback" \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

## Production vs Sandbox Comparison

| Feature | Sandbox | Production |
|---------|---------|------------|
| API URL | sandbox.safaricom.co.ke | api.safaricom.co.ke |
| Real Money | No | Yes |
| Test Numbers | Provided | Real numbers only |
| Callback URL | Optional | Required (HTTPS) |
| Auto-approval | Yes | No (user confirms) |
| Transaction Limit | None | Based on account |

## Success Indicators

Your production setup is successful when:

✅ STK Push appears on real phone
✅ User can enter PIN and complete payment
✅ Callback is received within 30 seconds
✅ Order is created in database
✅ User sees confirmation message
✅ Transaction appears in M-Pesa statement
✅ Money reflects in your Paybill/Till

## Next Steps

After successful production setup:

1. **Implement email notifications** for order confirmations
2. **Add SMS notifications** for payment confirmations
3. **Set up reconciliation** process for failed transactions
4. **Implement refund handling** for cancelled orders
5. **Add transaction reports** for accounting

---

**🎉 Congratulations! Your M-Pesa integration is now live in production!**

For support or questions, refer to:
- Safaricom Daraja Documentation: https://developer.safaricom.co.ke
- M-Pesa API Support: apisupport@safaricom.co.ke
