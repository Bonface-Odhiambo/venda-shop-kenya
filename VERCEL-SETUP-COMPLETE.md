# Complete Vercel Deployment Setup Guide

## The Error You're Seeing

```
Start by importing your Prisma Client (See: https://pris.ly/d/importing-client)
```

This means Prisma Client couldn't be generated during build because **DATABASE_URL is missing** in Vercel.

## Fix: Add All Environment Variables to Vercel

### Step 1: Go to Vercel Dashboard

 1. Visit: https://vercel.com/dashboard
2. Click on your project: `venda-shop-kenya`
3. Go to **Settings** → **Environment Variables**

### Step 2: Add ALL These Variables

**CRITICAL - Add these one by one:**

#### Database (REQUIRED for Prisma)
```
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
```
⚠️ **This MUST be set or deployment will fail!**

#### S3 Storage
```
S3_UPLOADS_BUCKET=your-bucket-name
S3_UPLOADS_REGION=auto
S3_UPLOADS_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_UPLOADS_HOST=https://your-bucket.r2.dev
```

#### M-Pesa (Production)
```
MPESA_CONSUMER_KEY=your-production-consumer-key
MPESA_CONSUMER_SECRET=your-production-consumer-secret
MPESA_SHORTCODE=your-paybill-or-till-number
MPESA_PASSKEY=your-production-passkey
MPESA_ENVIRONMENT=production
MPESA_MOCK_MODE=false
```

#### App URL (REQUIRED for SEO)
```
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```
Or use your custom domain if you have one.

### Step 3: Set Environment for Each Variable

For each variable, select:
- ✅ **Production**
- ✅ **Preview** (optional)
- ✅ **Development** (optional)

### Step 4: Redeploy

After adding all variables:
1. Go to **Deployments** tab
2. Click on the latest failed deployment
3. Click **"Redeploy"** button
4. OR push a new commit to trigger deployment

## Alternative: Use Vercel CLI

If the dashboard doesn't work, use CLI:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link to your project
vercel link

# Add environment variables (one by one)
vercel env add DATABASE_URL production
# Paste your database URL when prompted

vercel env add S3_UPLOADS_BUCKET production
# Continue for all variables...

# Deploy
vercel --prod
```

## Common Issues & Solutions

### Issue 1: "Invalid postgres connection string"
**Solution:** Make sure DATABASE_URL includes `?sslmode=require` at the end

### Issue 2: "Prisma Client not generated"
**Solution:** DATABASE_URL must be set. Vercel runs `postinstall` which generates Prisma Client.

### Issue 3: "Build succeeds but runtime errors"
**Solution:** Check that ALL environment variables are set, especially:
- `DATABASE_URL`
- `NEXT_PUBLIC_APP_URL`
- All S3 variables

### Issue 4: "Module not found: @prisma/client"
**Solution:** 
1. Make sure `postinstall` script exists in package.json (it does)
2. Make sure DATABASE_URL is set in Vercel
3. Clear build cache and redeploy

## Database Setup for Production

### Option 1: Neon (Recommended - Free Tier)
1. Go to https://neon.tech
2. Create account
3. Create new project
4. Copy connection string
5. Add to Vercel as `DATABASE_URL`

### Option 2: Supabase
1. Go to https://supabase.com
2. Create project
3. Get connection string from Settings → Database
4. Use "Connection Pooling" URL for better performance
5. Add to Vercel as `DATABASE_URL`

### Option 3: Railway
1. Go to https://railway.app
2. Create PostgreSQL database
3. Copy connection string
4. Add to Vercel as `DATABASE_URL`

## After Successful Deployment

### 1. Run Database Migrations
```bash
# Using Vercel CLI
vercel env pull .env.production
npx prisma migrate deploy

# OR use Prisma Studio
npx prisma studio
```

### 2. Seed Database (Optional)
```bash
npm run seed
```

### 3. Create Admin User
Visit: `https://your-domain.vercel.app/register-admin`

### 4. Test M-Pesa
- Make sure callback URL is registered in Daraja
- Callback URL: `https://your-domain.vercel.app/api/mpesa/callback`

## Checklist Before Deployment

- [ ] DATABASE_URL added to Vercel
- [ ] All S3 variables added
- [ ] All M-Pesa variables added (production credentials)
- [ ] NEXT_PUBLIC_APP_URL set to your domain
- [ ] Database is accessible (test connection)
- [ ] M-Pesa callback URL registered in Daraja
- [ ] Git author configured (principalresearcher138@gmail.com)

## Quick Test

After deployment, test these URLs:
- ✅ Homepage: `https://your-domain.vercel.app`
- ✅ About: `https://your-domain.vercel.app/about`
- ✅ Products load correctly
- ✅ Admin login: `https://your-domain.vercel.app/login`

## Still Having Issues?

### Check Build Logs
1. Go to Vercel Dashboard
2. Click on failed deployment
3. Read the full build log
4. Look for specific error messages

### Common Error Messages

**"Error: @prisma/client did not initialize yet"**
→ DATABASE_URL not set

**"Invalid `prisma.product.findMany()` invocation"**
→ Database connection failed, check DATABASE_URL

**"Cannot find module '@prisma/client'"**
→ Prisma generate failed, check postinstall script

**"Invalid URL"**
→ NEXT_PUBLIC_APP_URL not set or invalid

## Need Help?

1. Check Vercel logs for specific errors
2. Verify all environment variables are set
3. Test database connection separately
4. Make sure you're using production credentials for M-Pesa

---

**Most Common Fix:** Just add `DATABASE_URL` to Vercel environment variables and redeploy! 🚀
