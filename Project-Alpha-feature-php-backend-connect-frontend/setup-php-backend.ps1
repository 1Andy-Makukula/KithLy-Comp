# KithLy PHP Backend Setup Script
# This script creates the necessary folder structure in XAMPP and copies the test files

Write-Host "`n🚀 KithLy PHP Backend Setup" -ForegroundColor Cyan
Write-Host "================================`n" -ForegroundColor Cyan

# Check if XAMPP directory exists
$xamppPath = "C:\xampp\htdocs"
if (-not (Test-Path $xamppPath)) {
    Write-Host "❌ XAMPP not found at C:\xampp\htdocs" -ForegroundColor Red
    Write-Host "   Please install XAMPP first or update the path in this script.`n" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit
}

Write-Host "✅ XAMPP found at $xamppPath" -ForegroundColor Green

# Create API directory structure
$apiPath = "$xamppPath\kithly-api\api"
Write-Host "`nCreating directory structure..." -ForegroundColor Yellow

try {
    if (-not (Test-Path $apiPath)) {
        New-Item -Path $apiPath -ItemType Directory -Force | Out-Null
        Write-Host "✅ Created: $apiPath" -ForegroundColor Green
    } else {
        Write-Host "✅ Directory already exists: $apiPath" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Failed to create directory: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}

# Copy test files
$sourcePath = "$PSScriptRoot\php-templates"
Write-Host "`nCopying test files..." -ForegroundColor Yellow

# Check if source files exist
if (-not (Test-Path "$sourcePath\test.php")) {
    Write-Host "❌ Source files not found at $sourcePath" -ForegroundColor Red
    Write-Host "   Make sure you're running this script from the project root.`n" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit
}

try {
    # Copy test.php
    Copy-Item "$sourcePath\test.php" -Destination "$apiPath\test.php" -Force
    Write-Host "✅ Copied: test.php" -ForegroundColor Green
    
    # Copy cors.php
    Copy-Item "$sourcePath\cors.php" -Destination "$apiPath\cors.php" -Force
    Write-Host "✅ Copied: cors.php" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Failed to copy files: $_" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit
}

# Test if XAMPP Apache is running by attempting to access localhost
Write-Host "`nTesting connection..." -ForegroundColor Yellow

try {
    $response = Invoke-WebRequest -Uri "http://localhost/kithly-api/api/test.php" -UseBasicParsing -ErrorAction Stop
    $json = $response.Content | ConvertFrom-Json
    
    Write-Host "`n✅ SUCCESS! PHP backend is working!" -ForegroundColor Green
    Write-Host "`nTest Response:" -ForegroundColor Cyan
    Write-Host "  Message: $($json.message)" -ForegroundColor White
    Write-Host "  Timestamp: $($json.timestamp)" -ForegroundColor White
    Write-Host "  PHP Version: $($json.php_version)" -ForegroundColor White
    
} catch {
    Write-Host "`n⚠️  Could not connect to test endpoint" -ForegroundColor Yellow
    Write-Host "   This might mean Apache is not running in XAMPP." -ForegroundColor Yellow
    Write-Host "`n   Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Open XAMPP Control Panel" -ForegroundColor White
    Write-Host "   2. Start Apache (click Start button)" -ForegroundColor White
    Write-Host "   3. Visit: http://localhost/kithly-api/api/test.php" -ForegroundColor White
}

# Test from React port (simulate CORS)
Write-Host "`nTesting CORS from React port..." -ForegroundColor Yellow

try {
    $headers = @{
        "Origin" = "http://localhost:5173"
    }
    $response = Invoke-WebRequest -Uri "http://localhost/kithly-api/api/test.php" -Headers $headers -UseBasicParsing -ErrorAction Stop
    
    # Check if CORS headers are present
    $corsHeader = $response.Headers["Access-Control-Allow-Origin"]
    
    if ($corsHeader -eq "http://localhost:5173") {
        Write-Host "✅ CORS headers are correctly set!" -ForegroundColor Green
        Write-Host "   Your React app can now communicate with PHP backend.`n" -ForegroundColor Green
    } else {
        Write-Host "⚠️  CORS headers might not be set correctly" -ForegroundColor Yellow
        Write-Host "   Expected: http://localhost:5173" -ForegroundColor White
        Write-Host "   Got: $corsHeader`n" -ForegroundColor White
    }
    
} catch {
    Write-Host "⚠️  Could not test CORS (Apache might not be running)`n" -ForegroundColor Yellow
}

# Summary
Write-Host "`n================================" -ForegroundColor Cyan
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan

Write-Host "`nFiles created:" -ForegroundColor Cyan
Write-Host "  📁 $apiPath\test.php" -ForegroundColor White
Write-Host "  📁 $apiPath\cors.php" -ForegroundColor White

Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "  1. Ensure XAMPP Apache is running" -ForegroundColor White
Write-Host "  2. Test in browser: http://localhost/kithly-api/api/test.php" -ForegroundColor White
Write-Host "  3. Test from React console (F12):" -ForegroundColor White
Write-Host "     fetch('http://localhost/kithly-api/api/test.php')" -ForegroundColor Gray
Write-Host "       .then(r => r.json())" -ForegroundColor Gray
Write-Host "       .then(data => console.log(data));" -ForegroundColor Gray
Write-Host "  4. Read CORS_SETUP.md for detailed instructions`n" -ForegroundColor White

Read-Host "Press Enter to exit"
