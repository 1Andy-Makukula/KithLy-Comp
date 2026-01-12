# KithLy Backend Health Check v2.0
# Verifies the Decoupled Architecture (React + PHP + MySQL)

Write-Host "`n🚀 KithLy Backend Health Check v2.0" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan

# 1. Check XAMPP Root
$xamppPath = "C:\xampp\htdocs\kithly-api"
if (-not (Test-Path $xamppPath)) {
  Write-Host "❌ Project folder not found at $xamppPath" -ForegroundColor Red
  Write-Host "   Please ensure your project is moved to C:\xampp\htdocs" -ForegroundColor Yellow
  exit
}
Write-Host "✅ Project Root Found: $xamppPath" -ForegroundColor Green

# 2. Verify Critical Folders
$folders = @(
  "$xamppPath\config",
  "$xamppPath\api",
  "$xamppPath\api\orders"
)

foreach ($folder in $folders) {
  if (-not (Test-Path $folder)) {
    New-Item -Path $folder -ItemType Directory -Force | Out-Null
    Write-Host "⚠️  Created missing folder: $folder" -ForegroundColor Yellow
  }
  else {
    Write-Host "✅ Folder exists: $folder" -ForegroundColor Green
  }
}

# 3. Verify Critical Files (The "Trust Loop" Components)
$files = @{
  "Database Config" = "$xamppPath\config\db.php"
  "Order List"      = "$xamppPath\api\orders\list.php"
  "Order Create"    = "$xamppPath\api\orders\create.php"
}

$missingFiles = $false

foreach ($name in $files.Keys) {
  $path = $files[$name]
  if (-not (Test-Path $path)) {
    Write-Host "❌ MISSING: $name ($path)" -ForegroundColor Red
    $missingFiles = $true
  }
  else {
    Write-Host "✅ Found: $name" -ForegroundColor Green
  }
}

if ($missingFiles) {
  Write-Host "`n🛑 CRITICAL FILES MISSING. Please create them before testing." -ForegroundColor Red
  exit
}

# 4. Test API Connectivity & CORS
Write-Host "`nTesting API Connectivity..." -ForegroundColor Yellow

try {
  # We test list.php because it connects to the DB
  $uri = "http://localhost/kithly-api/api/orders/list.php"
    
  # Simulate a React Request
  $params = @{
    Uri         = $uri
    Method      = "GET"
    Headers     = @{ "Origin" = "http://localhost:5173" }
    ErrorAction = "Stop"
  }

  $response = Invoke-WebRequest @params
    
  # Check Status
  if ($response.StatusCode -eq 200) {
    Write-Host "✅ API Connection Successful (200 OK)" -ForegroundColor Green
  }

  # Check CORS Header
  $cors = $response.Headers["Access-Control-Allow-Origin"]
  if ($cors -eq "http://localhost:5173") {
    Write-Host "✅ CORS Handshake Valid (Allowed: $cors)" -ForegroundColor Green
  }
  else {
    Write-Host "⚠️  CORS Issue: Header is '$cors'" -ForegroundColor Yellow
  }

  # Check Database Content
  $content = $response.Content
  if ($content -eq "[]") {
    Write-Host "ℹ️  Database Connected but Empty (Returns [])" -ForegroundColor Cyan
  }
  elseif ($content -match "total") {
    Write-Host "✅ Database Connected & Has Orders!" -ForegroundColor Green
  }
  else {
    Write-Host "⚠️  Unexpected Response: $content" -ForegroundColor Yellow
  }

}
catch {
  Write-Host "❌ Connection Failed: $_" -ForegroundColor Red
  Write-Host "   Is Apache running in XAMPP?" -ForegroundColor White
  Write-Host "   Is MySQL running on Port 3307?" -ForegroundColor White
}

Write-Host "`n======================================" -ForegroundColor Cyan
Write-Host "Health Check Complete." -ForegroundColor Cyan