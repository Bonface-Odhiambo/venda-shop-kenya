# Environment Variables

## Required Variables

Add these to your `.env` file:

```env
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# S3 Storage (Cloudflare R2 or AWS S3)
S3_UPLOADS_BUCKET=your-bucket-name
S3_UPLOADS_REGION=auto
S3_UPLOADS_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_UPLOADS_HOST=https://your-bucket.r2.dev

# M-Pesa Configuration
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=your-paybill-or-till-number
MPESA_PASSKEY=your-passkey
MPESA_ENVIRONMENT=sandbox  # or "production"
MPESA_MOCK_MODE=false  # Set to "true" only if Incapsula blocks requests

# App URL (Required for SEO and production)
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change to https://vendashop.co.ke in production
```

## Important Notes

### NEXT_PUBLIC_APP_URL
- **Development**: `http://localhost:3000`
- **Production**: `https://vendashop.co.ke` (or your actual domain)
- **Required for**: SEO metadata, Open Graph images, sitemaps, email links
- **Must include**: Protocol (http:// or https://) and domain, NO trailing slash

### M-Pesa Environment
- **sandbox**: For testing with test credentials
- **production**: For live transactions with production credentials

### S3 Storage
- Works with Cloudflare R2 (recommended) or AWS S3
- Used for product images and file uploads

## Adding to Your .env File

1. Copy the template above
2. Replace all `your-*` values with actual credentials
3. Save as `.env` in the project root
4. Never commit `.env` to git (already in .gitignore)

## Production Deployment

When deploying to Vercel/Netlify:
1. Add all environment variables in the dashboard
2. Set `NEXT_PUBLIC_APP_URL` to your production domain
3. Set `MPESA_ENVIRONMENT=production`
4. Use production M-Pesa credentials
