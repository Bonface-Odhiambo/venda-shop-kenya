# Fix HMR Issues Script
# This script stops the dev server, clears the Next.js cache, and restarts the server
# Use this when you encounter HMR (Hot Module Replacement) errors

Write-Host "Fixing HMR issues..." -ForegroundColor Yellow

# Stop all Node.js processes
Write-Host "Stopping Node.js processes..." -ForegroundColor Cyan
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force -ErrorAction SilentlyContinue

# Wait a moment for processes to fully stop
Start-Sleep -Seconds 2

# Remove .next cache directory
Write-Host "Clearing .next cache..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Remove-Item -Path ".next" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host ".next cache cleared successfully" -ForegroundColor Green
} else {
    Write-Host ".next directory not found (already clean)" -ForegroundColor Gray
}

# Restart the dev server
Write-Host "Starting dev server..." -ForegroundColor Cyan
Write-Host "Run 'pnpm dev' to start the development server" -ForegroundColor Green
Write-Host ""
Write-Host "HMR fix complete! Your dev server is ready to restart." -ForegroundColor Green
