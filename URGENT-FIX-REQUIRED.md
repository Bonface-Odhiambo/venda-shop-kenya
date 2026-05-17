# 🚨 URGENT: Add Missing Environment Variable

## The Error
You're seeing "Invalid URL" error because `NEXT_PUBLIC_APP_URL` is not set in your `.env` file.

## Quick Fix (1 minute)

Open your `.env` file and add this line:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Full example:**
```env
# Your existing variables...
DATABASE_URL=postgresql://...
S3_UPLOADS_BUCKET=...
# ... etc ...

# Add this line at the end:
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## After Adding

1. **Save the `.env` file**
2. **Restart your dev server**:
   - Press `Ctrl+C` to stop the current server
   - Run `pnpm dev` again
3. **Refresh your browser**

The error should be gone! ✅

## For Production

When deploying to production, change it to:
```env
NEXT_PUBLIC_APP_URL=https://vendashop.co.ke
```

---

**That's it! Just add that one line to your `.env` file and restart the server.**
