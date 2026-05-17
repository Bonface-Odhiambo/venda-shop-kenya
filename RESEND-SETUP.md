# Resend Email Setup Instructions

## Issue: Verification Emails Not Sending

The verification email toast is showing on signup, but emails are not being sent successfully. This is likely due to **domain verification** requirements in Resend.

## Root Cause

Resend requires domain verification before sending emails from custom domains. Currently using:
```
EMAIL_FROM="Vendachain <noreply@vendachain.com>"
```

## Solution Options

### Option 1: Use Resend's Onboarding Domain (Quick Test)

For testing purposes, you can use Resend's onboarding domain:

1. Update `.env`:
```env
EMAIL_FROM="Vendachain <onboarding@resend.dev>"
```

2. Restart your dev server

**Note**: This domain has sending limits and should only be used for testing.

### Option 2: Verify Your Domain (Production)

For production use, verify your domain in Resend:

1. **Login to Resend Dashboard**: https://resend.com/domains

2. **Add Your Domain**:
   - Click "Add Domain"
   - Enter: `vendachain.com`

3. **Add DNS Records**:
   Resend will provide DNS records to add to your domain registrar:
   - SPF record (TXT)
   - DKIM records (TXT)
   - DMARC record (TXT)

4. **Wait for Verification**:
   - DNS propagation can take 24-48 hours
   - Resend will verify automatically

5. **Update `.env`**:
```env
EMAIL_FROM="Vendachain <noreply@vendachain.com>"
```

### Option 3: Use a Subdomain

If you don't want to verify the main domain:

1. Add subdomain in Resend: `mail.vendachain.com`
2. Add DNS records for subdomain
3. Update `.env`:
```env
EMAIL_FROM="Vendachain <noreply@mail.vendachain.com>"
```

## Quick Fix for Testing NOW

**Immediate solution to test email verification:**

1. Open `.env` file
2. Change this line:
```env
EMAIL_FROM="Vendachain <noreply@vendachain.com>"
```

To this:
```env
EMAIL_FROM="Vendachain <onboarding@resend.dev>"
```

3. Restart your dev server:
```bash
# Kill existing server
taskkill /F /PID <process_id>

# Start fresh
pnpm dev
```

4. Try signing up again - emails should now send!

## Verify Email Sending

After making changes, check your server logs for:
- ✅ `Verification email sent successfully to user@example.com`
- ✅ `Resend response: { id: 'xxx', ... }`

Or errors like:
- ❌ `Failed to send verification email`
- ❌ `Domain not verified`

## Current Configuration

- **Resend API Key**: Configured in `.env`
- **From Address**: `Vendachain <noreply@vendachain.com>` (needs verification)
- **Templates**: Beautiful HTML templates in `lib/emailTemplates.ts`
- **Auth Config**: Email verification enabled in `lib/auth-server.ts`

## Testing Checklist

After changing to onboarding domain:

- [ ] Restart dev server
- [ ] Go to `/signup`
- [ ] Create test account
- [ ] Check server logs for success message
- [ ] Check email inbox for verification email
- [ ] Click verification link
- [ ] Verify account successfully
- [ ] Login with verified account

## Production Checklist

Before deploying:

- [ ] Verify domain in Resend dashboard
- [ ] Add all DNS records
- [ ] Wait for verification (24-48 hours)
- [ ] Test with verified domain
- [ ] Update production `.env` with verified domain
- [ ] Remove onboarding domain from code

## Support

If emails still don't send after using onboarding domain:
1. Check Resend API key is valid
2. Check Resend dashboard for error logs
3. Verify API key has correct permissions
4. Check rate limits in Resend dashboard

## Additional Resources

- Resend Documentation: https://resend.com/docs
- Domain Verification Guide: https://resend.com/docs/dashboard/domains/introduction
- API Reference: https://resend.com/docs/api-reference/emails/send-email
