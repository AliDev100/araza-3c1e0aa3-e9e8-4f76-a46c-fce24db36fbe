# Test all APIs

Write-Host "=== Testing Backend APIs ===" -ForegroundColor Cyan

# Test 1: Debug ping (should work - marked @Public)
Write-Host "`n[TEST 1] GET /api/debug/ping" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3333/api/debug/ping" -ErrorAction Stop
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "✗ Error: $_" -ForegroundColor Red
}

# Test 2: Login with valid credentials
Write-Host "`n[TEST 2] POST /api/auth/login (owner@gmail.com)" -ForegroundColor Yellow
try {
    $body = @{
        email = "owner@gmail.com"
        password = "password123"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "http://localhost:3333/api/auth/login" `
        -Method POST `
        -Headers @{"Content-Type" = "application/json"} `
        -Body $body `
        -ErrorAction Stop
    
    Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
    $json = $response.Content | ConvertFrom-Json
    Write-Host "Response: AccessToken=$($json.accessToken.Length) chars, RefreshToken=$($json.refreshToken.Length) chars" -ForegroundColor Green
    
    # Save tokens for later use
    $global:accessToken = $json.accessToken
    $global:refreshToken = $json.refreshToken
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "$($_.Exception.Response.Content)" -ForegroundColor Red
}

# Test 3: Get user profile (requires token)
Write-Host "`n[TEST 3] GET /api/users/me (with JWT token)" -ForegroundColor Yellow
if ($global:accessToken) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3333/api/users/me" `
            -Headers @{"Authorization" = "Bearer $($global:accessToken)"} `
            -ErrorAction Stop
        
        Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "Response: $($response.Content)" -ForegroundColor Green
    } catch {
        Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "⚠ Skipped (no token from login)" -ForegroundColor Yellow
}

# Test 4: Get tasks (requires token)
Write-Host "`n[TEST 4] GET /api/tasks (with JWT token)" -ForegroundColor Yellow
if ($global:accessToken) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3333/api/tasks" `
            -Headers @{"Authorization" = "Bearer $($global:accessToken)"} `
            -ErrorAction Stop
        
        Write-Host "✓ Status: $($response.StatusCode)" -ForegroundColor Green
        $json = $response.Content | ConvertFrom-Json
        Write-Host "Response: Found $($json.Length) tasks" -ForegroundColor Green
    } catch {
        Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "⚠ Skipped (no token from login)" -ForegroundColor Yellow
}

Write-Host "`n=== All Tests Complete ===" -ForegroundColor Cyan
