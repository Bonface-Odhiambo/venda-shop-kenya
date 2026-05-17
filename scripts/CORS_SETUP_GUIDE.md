# Tigris S3 CORS Setup Guide

This guide will help you apply CORS configuration to your Tigris S3 bucket.

## Prerequisites

1. **AWS CLI installed** - [Download here](https://aws.amazon.com/cli/)
2. **Environment variables** - Your `.env` file should have:
   - `S3_UPLOADS_BUCKET` - Your bucket name
   - `S3_UPLOADS_ENDPOINT` - Your Tigris endpoint URL
   - `S3_ACCESS_KEY` - Your access key
   - `S3_SECRET_KEY` - Your secret key

## Option 1: Using the TypeScript Script (Recommended)

This is the easiest method and uses your existing `.env` file:

```bash
# Run the setup script
pnpm run setup-cors
```

The script will:
- ✅ Load credentials from `.env`
- ✅ Apply CORS configuration from `scripts/cors.json`
- ✅ Show success/error messages

## Option 2: Using AWS CLI Directly

### Step 1: Configure AWS CLI with Tigris Credentials

Create or edit `~/.aws/credentials`:

```ini
[tigris]
aws_access_key_id = YOUR_S3_ACCESS_KEY
aws_secret_access_key = YOUR_S3_SECRET_KEY
```

Create or edit `~/.aws/config`:

```ini
[profile tigris]
region = auto
output = json
```

### Step 2: Apply CORS Configuration

**Windows (PowerShell):**
```powershell
aws s3api put-bucket-cors `
  --bucket YOUR_BUCKET_NAME `
  --cors-configuration file://scripts/cors.json `
  --endpoint-url YOUR_ENDPOINT_URL `
  --profile tigris
```

**Linux/Mac:**
```bash
aws s3api put-bucket-cors \
  --bucket YOUR_BUCKET_NAME \
  --cors-configuration file://scripts/cors.json \
  --endpoint-url YOUR_ENDPOINT_URL \
  --profile tigris
```

**Replace:**
- `YOUR_BUCKET_NAME` with your actual bucket name (from `S3_UPLOADS_BUCKET`)
- `YOUR_ENDPOINT_URL` with your Tigris endpoint (from `S3_UPLOADS_ENDPOINT`)

### Step 3: Verify CORS Configuration

**Windows (PowerShell):**
```powershell
aws s3api get-bucket-cors `
  --bucket YOUR_BUCKET_NAME `
  --endpoint-url YOUR_ENDPOINT_URL `
  --profile tigris
```

**Linux/Mac:**
```bash
aws s3api get-bucket-cors \
  --bucket YOUR_BUCKET_NAME \
  --endpoint-url YOUR_ENDPOINT_URL \
  --profile tigris
```

## Example with Actual Values

If your `.env` has:
```
S3_UPLOADS_BUCKET=venda-s3-bucket
S3_UPLOADS_ENDPOINT=https://fly.storage.tigris.dev
```

Then run:

**Windows:**
```powershell
aws s3api put-bucket-cors `
  --bucket venda-s3-bucket `
  --cors-configuration file://scripts/cors.json `
  --endpoint-url https://fly.storage.tigris.dev `
  --profile tigris
```

**Linux/Mac:**
```bash
aws s3api put-bucket-cors \
  --bucket venda-s3-bucket \
  --cors-configuration file://scripts/cors.json \
  --endpoint-url https://fly.storage.tigris.dev \
  --profile tigris
```

## Troubleshooting

### Error: "Unable to locate credentials"

**Solution:** Configure AWS CLI credentials:
```bash
aws configure --profile tigris
```

Enter:
- AWS Access Key ID: `YOUR_S3_ACCESS_KEY`
- AWS Secret Access Key: `YOUR_S3_SECRET_KEY`
- Default region name: `auto`
- Default output format: `json`

### Error: "Could not connect to the endpoint URL"

**Solution:** Check your endpoint URL format. It should be:
- ✅ `https://fly.storage.tigris.dev`
- ❌ `fly.storage.tigris.dev` (missing https://)

### Error: "The specified bucket does not exist"

**Solution:** Verify bucket name matches exactly:
```bash
aws s3 ls --endpoint-url YOUR_ENDPOINT_URL --profile tigris
```

### Error: "Access Denied"

**Solution:** Verify your access key and secret key are correct:
1. Check `.env` file
2. Re-configure AWS CLI with correct credentials

## Verification Steps

After applying CORS, verify it works:

1. **Check CORS configuration:**
   ```bash
   aws s3api get-bucket-cors \
     --bucket YOUR_BUCKET_NAME \
     --endpoint-url YOUR_ENDPOINT_URL \
     --profile tigris
   ```

2. **Test file upload from browser:**
   - Go to your app's seller registration page
   - Try uploading a file
   - Check browser console for CORS errors
   - Should see no CORS errors

3. **Check browser network tab:**
   - Open DevTools → Network
   - Upload a file
   - Look for OPTIONS request (preflight)
   - Should return 200 OK with CORS headers

## Expected Output

### Successful CORS Application:
```json
{
  "CORSRules": [
    {
      "AllowedHeaders": [
        "Content-Type",
        "Content-Length",
        "x-amz-checksum-crc32",
        "x-amz-sdk-checksum-algorithm",
        "x-amz-content-sha256",
        "x-amz-date",
        "authorization"
      ],
      "AllowedMethods": [
        "GET",
        "PUT",
        "POST",
        "DELETE",
        "HEAD"
      ],
      "AllowedOrigins": [
        "https://www.vendachain.com",
        "https://vendachain.com",
        "http://localhost:3000"
      ],
      "ExposeHeaders": [
        "ETag",
        "x-amz-server-side-encryption",
        "x-amz-request-id",
        "x-amz-id-2"
      ],
      "MaxAgeSeconds": 3600
    }
  ]
}
```

## Quick Reference

| Command | Purpose |
|---------|---------|
| `pnpm run setup-cors` | Apply CORS using TypeScript script |
| `aws s3api put-bucket-cors` | Apply CORS using AWS CLI |
| `aws s3api get-bucket-cors` | View current CORS configuration |
| `aws s3api delete-bucket-cors` | Remove CORS configuration |
| `aws s3 ls` | List all buckets |

## Security Notes

- ✅ CORS only allows specific origins (vendachain.com, localhost)
- ✅ Credentials never exposed to browser
- ✅ Presigned URLs expire after use
- ✅ HTTPS required for production
- ❌ Don't add `*` (wildcard) to AllowedOrigins in production

## Next Steps

After CORS is configured:

1. ✅ Test file upload in development (localhost:3000)
2. ✅ Test file upload in production (vendachain.com)
3. ✅ Monitor for any CORS errors
4. ✅ Update allowed origins if you add new domains

## Support

If you encounter issues:

1. Check the [Tigris documentation](https://www.tigrisdata.com/docs/)
2. Verify environment variables in `.env`
3. Check AWS CLI version: `aws --version`
4. Review browser console for specific error messages
