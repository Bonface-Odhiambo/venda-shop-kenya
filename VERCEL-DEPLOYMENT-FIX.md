# Fix Vercel Deployment - GitHub Author Issue

## Problem
Vercel sees commits from your collaborator (gerkim62@gmail.com) instead of you, causing deployment failures.

## Solution

### Step 1: Set Your Git Identity (Run These Commands)

```bash
# Replace with YOUR name
git config user.name "Bonface Odhiambo"

# Replace with YOUR GitHub email (the one you use to login to GitHub)
git config user.email "your-github-email@example.com"
```

**Important:** Use the SAME email that you use to login to your GitHub account (Bonface-Odhiambo).

### Step 2: Verify Configuration

```bash
git config user.name
git config user.email
```

Should show YOUR name and email, not gerkim62@gmail.com.

### Step 3: Make a Test Commit

```bash
git commit --allow-empty -m "test: trigger deployment with correct author"
git push
```

### Step 4: Check Vercel

1. Go to your Vercel dashboard
2. Check if the deployment succeeds
3. If it still fails, go to Step 5

### Step 5: Reconnect Vercel to GitHub (If Needed)

1. Go to Vercel Dashboard: https://vercel.com/dashboard
2. Go to your project settings
3. Click "Git" tab
4. Click "Disconnect" (if connected)
5. Click "Connect Git Repository"
6. Select your repository: `Bonface-Odhiambo/venda-shop-kenya`
7. Make sure YOU are the one connecting it (not your collaborator)

### Step 6: Set Environment Variables in Vercel

Don't forget to add all your `.env` variables in Vercel:

1. Go to Project Settings → Environment Variables
2. Add all variables from your `.env` file:
   - `DATABASE_URL`
   - `S3_UPLOADS_BUCKET`
   - `S3_UPLOADS_ENDPOINT`
   - `S3_ACCESS_KEY`
   - `S3_SECRET_KEY`
   - `S3_UPLOADS_HOST`
   - `S3_UPLOADS_REGION`
   - `MPESA_CONSUMER_KEY`
   - `MPESA_CONSUMER_SECRET`
   - `MPESA_SHORTCODE`
   - `MPESA_PASSKEY`
   - `MPESA_ENVIRONMENT=production`
   - `MPESA_MOCK_MODE=false`
   - `NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app` (or your custom domain)

3. Click "Save"
4. Redeploy

## Alternative: Use Vercel CLI

If the above doesn't work, deploy directly using Vercel CLI:

```bash
# Install Vercel CLI
pnpm add -g vercel

# Login to Vercel (use YOUR account)
vercel login

# Deploy
vercel --prod
```

## Future Commits

From now on, all your commits will be attributed to YOU, and Vercel deployments should work automatically.

---

**Quick Check:** Run `git log -1` and verify the author is YOU, not gerkim62@gmail.com.
