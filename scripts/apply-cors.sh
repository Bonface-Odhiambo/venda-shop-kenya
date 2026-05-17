#!/bin/bash
# Bash script to apply CORS configuration to Tigris S3 bucket
# This script reads environment variables from .env file and applies CORS

set -e

echo "=== Tigris S3 CORS Configuration Script ==="
echo ""

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "✗ AWS CLI not found. Please install it from: https://aws.amazon.com/cli/"
    exit 1
fi

AWS_VERSION=$(aws --version 2>&1)
echo "✓ AWS CLI found: $AWS_VERSION"

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Load .env file
ENV_FILE="$PROJECT_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
    echo "✗ .env file not found at: $ENV_FILE"
    exit 1
fi

echo "✓ Loading environment variables from .env"

# Export variables from .env
set -a
source "$ENV_FILE"
set +a

# Validate required variables
if [ -z "$S3_UPLOADS_BUCKET" ]; then
    echo "✗ S3_UPLOADS_BUCKET not found in .env"
    exit 1
fi

if [ -z "$S3_UPLOADS_ENDPOINT" ]; then
    echo "✗ S3_UPLOADS_ENDPOINT not found in .env"
    exit 1
fi

if [ -z "$S3_ACCESS_KEY" ]; then
    echo "✗ S3_ACCESS_KEY not found in .env"
    exit 1
fi

if [ -z "$S3_SECRET_KEY" ]; then
    echo "✗ S3_SECRET_KEY not found in .env"
    exit 1
fi

echo ""
echo "Configuration:"
echo "  Bucket: $S3_UPLOADS_BUCKET"
echo "  Endpoint: $S3_UPLOADS_ENDPOINT"
echo ""

# Set AWS credentials as environment variables
export AWS_ACCESS_KEY_ID="$S3_ACCESS_KEY"
export AWS_SECRET_ACCESS_KEY="$S3_SECRET_KEY"

# Path to CORS configuration file
CORS_FILE="$SCRIPT_DIR/cors.json"
if [ ! -f "$CORS_FILE" ]; then
    echo "✗ cors.json not found at: $CORS_FILE"
    exit 1
fi

echo "✓ CORS configuration file found"
echo ""

# Apply CORS configuration
echo "Applying CORS configuration..."

if aws s3api put-bucket-cors \
    --bucket "$S3_UPLOADS_BUCKET" \
    --cors-configuration "file://$CORS_FILE" \
    --endpoint-url "$S3_UPLOADS_ENDPOINT"; then
    echo "✓ CORS configuration applied successfully!"
else
    echo "✗ Failed to apply CORS configuration"
    exit 1
fi

echo ""
echo "Verifying CORS configuration..."

# Verify CORS configuration
if CORS_CONFIG=$(aws s3api get-bucket-cors \
    --bucket "$S3_UPLOADS_BUCKET" \
    --endpoint-url "$S3_UPLOADS_ENDPOINT" 2>&1); then
    echo "✓ CORS configuration verified!"
    echo ""
    echo "Current CORS Configuration:"
    echo "$CORS_CONFIG" | jq '.' 2>/dev/null || echo "$CORS_CONFIG"
else
    echo "✗ Failed to verify CORS configuration"
    echo "$CORS_CONFIG"
fi

echo ""
echo "=== Done ==="
