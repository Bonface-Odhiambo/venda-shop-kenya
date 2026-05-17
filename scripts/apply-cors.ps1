# PowerShell script to apply CORS configuration to Tigris S3 bucket
# This script reads environment variables from .env file and applies CORS

Write-Host "=== Tigris S3 CORS Configuration Script ===" -ForegroundColor Cyan
Write-Host ""

# Check if AWS CLI is installed
try {
    $awsVersion = aws --version 2>&1
    Write-Host "✓ AWS CLI found: $awsVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ AWS CLI not found. Please install it from: https://aws.amazon.com/cli/" -ForegroundColor Red
    exit 1
}

# Load .env file
$envFile = Join-Path $PSScriptRoot ".." ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "✗ .env file not found at: $envFile" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Loading environment variables from .env" -ForegroundColor Green

# Parse .env file
$envVars = @{}
Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.+)$') {
        $key = $matches[1].Trim()
        $value = $matches[2].Trim().Trim('"').Trim("'")
        $envVars[$key] = $value
    }
}

# Get required variables
$bucket = $envVars['S3_UPLOADS_BUCKET']
$endpoint = $envVars['S3_UPLOADS_ENDPOINT']
$accessKey = $envVars['S3_ACCESS_KEY']
$secretKey = $envVars['S3_SECRET_KEY']

# Validate required variables
if (-not $bucket) {
    Write-Host "✗ S3_UPLOADS_BUCKET not found in .env" -ForegroundColor Red
    exit 1
}
if (-not $endpoint) {
    Write-Host "✗ S3_UPLOADS_ENDPOINT not found in .env" -ForegroundColor Red
    exit 1
}
if (-not $accessKey) {
    Write-Host "✗ S3_ACCESS_KEY not found in .env" -ForegroundColor Red
    exit 1
}
if (-not $secretKey) {
    Write-Host "✗ S3_SECRET_KEY not found in .env" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Configuration:" -ForegroundColor Yellow
Write-Host "  Bucket: $bucket" -ForegroundColor White
Write-Host "  Endpoint: $endpoint" -ForegroundColor White
Write-Host ""

# Set AWS credentials as environment variables for this session
$env:AWS_ACCESS_KEY_ID = $accessKey
$env:AWS_SECRET_ACCESS_KEY = $secretKey

# Path to CORS configuration file
$corsFile = Join-Path $PSScriptRoot "cors.json"
if (-not (Test-Path $corsFile)) {
    Write-Host "✗ cors.json not found at: $corsFile" -ForegroundColor Red
    exit 1
}

Write-Host "✓ CORS configuration file found" -ForegroundColor Green
Write-Host ""

# Apply CORS configuration
Write-Host "Applying CORS configuration..." -ForegroundColor Yellow

try {
    $result = aws s3api put-bucket-cors `
        --bucket $bucket `
        --cors-configuration "file://$corsFile" `
        --endpoint-url $endpoint `
        2>&1

    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ CORS configuration applied successfully!" -ForegroundColor Green
    } else {
        Write-Host "✗ Failed to apply CORS configuration" -ForegroundColor Red
        Write-Host $result -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "✗ Error applying CORS: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Verifying CORS configuration..." -ForegroundColor Yellow

# Verify CORS configuration
try {
    $corsConfig = aws s3api get-bucket-cors `
        --bucket $bucket `
        --endpoint-url $endpoint `
        2>&1

    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ CORS configuration verified!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Current CORS Configuration:" -ForegroundColor Cyan
        Write-Host $corsConfig -ForegroundColor White
    } else {
        Write-Host "✗ Failed to verify CORS configuration" -ForegroundColor Red
        Write-Host $corsConfig -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Error verifying CORS: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Done ===" -ForegroundColor Cyan
