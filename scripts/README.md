# Tigris S3 CORS Setup

This directory contains scripts to configure your Tigris S3 bucket for file uploads.

## Problem

When uploading files directly from the browser to Tigris S3 using presigned URLs, you may encounter CORS errors:

```
Access to fetch at 'https://old-water-685.fly.storage.tigris.dev/...' from origin 'https://www.vendachain.com' 
has been blocked by CORS policy: Response to preflight request doesn't pass access control check: 
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

## Solution

Run the CORS setup script to configure your Tigris bucket with the correct CORS rules.

### Steps to Fix

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Ensure your `.env` file contains the required variables**:
   - `S3_UPLOADS_BUCKET` - Your Tigris bucket name
   - `S3_UPLOADS_ENDPOINT` - Your Tigris endpoint URL
   - `S3_UPLOADS_REGION` - Region (usually "auto" for Tigris)
   - `S3_ACCESS_KEY` - Your Tigris access key
   - `S3_SECRET_KEY` - Your Tigris secret key

3. **Run the CORS setup script**:
   ```bash
   pnpm run setup-cors
   ```

   Or directly with pnpm:
   ```bash
   pnpm exec tsx scripts/setup-tigris-cors.ts
   ```

4. **Verify the configuration**:
   The script will output the CORS rules that were applied. You should see:
   ```
   CORS configuration applied successfully!
   ```

### What the Script Does

The script configures your Tigris bucket with CORS rules that:

- Allow uploads from your production domain (`https://www.vendachain.com`)
- Allow uploads from your alternate domain (`https://vendachain.com`)
- Allow uploads from localhost for development (`http://localhost:3000`)
- Enable the necessary HTTP methods (GET, PUT, POST, DELETE, HEAD)
- Allow required headers for S3 uploads
- Set appropriate cache duration for CORS preflight requests

### Allowed Origins

By default, the script allows:
- `https://www.vendachain.com`
- `https://vendachain.com`
- `http://localhost:3000`

To add more origins, edit the `AllowedOrigins` array in `setup-tigris-cors.ts`.

### Troubleshooting

If you still encounter CORS errors after running the script:

1. **Check your environment variables** are correctly set
2. **Verify the bucket name** matches your configuration
3. **Wait a few minutes** for the CORS configuration to propagate
4. **Clear your browser cache** and try again
5. **Check the browser console** for the exact error message

### Additional Notes

- The CORS configuration only needs to be run once per bucket
- If you change domains or add new ones, re-run the script
- The script is idempotent - it's safe to run multiple times
