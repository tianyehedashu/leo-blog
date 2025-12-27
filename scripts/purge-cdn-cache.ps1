# Cloudflare CDN Cache Purge Script

param(
    [switch]$All,
    [string[]]$Files
)

$ErrorActionPreference = "Stop"

# Load environment variables
$envFile = Join-Path (Split-Path -Parent $PSScriptRoot) ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
            [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
        }
    }
}

$ApiToken = $env:CLOUDFLARE_API_TOKEN
$ZoneId = $env:CLOUDFLARE_ZONE_ID
$Domain = $env:SITE_DOMAIN

# Check configuration
if (-not $ApiToken -or -not $ZoneId) {
    Write-Host "(!) Cloudflare API not configured" -ForegroundColor Yellow
    Write-Host "    Please copy .env.example to .env and fill in the config" -ForegroundColor Yellow
    Write-Host "    Skipping cache purge..." -ForegroundColor Yellow
    exit 0
}

$headers = @{
    "Authorization" = "Bearer $ApiToken"
    "Content-Type" = "application/json"
}

$baseUrl = "https://api.cloudflare.com/client/v4/zones/$ZoneId/purge_cache"

function Purge-AllCache {
    Write-Host "(*) Purging all CDN cache..." -ForegroundColor Cyan
    
    $body = @{ purge_everything = $true } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri $baseUrl -Method Post -Headers $headers -Body $body
        if ($response.success) {
            Write-Host "(+) Cache purged successfully!" -ForegroundColor Green
            return $true
        } else {
            Write-Host "(!) Purge failed: $($response.errors | ConvertTo-Json)" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "(!) Request failed: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

function Purge-Files {
    param([string[]]$FileUrls)
    
    Write-Host "(*) Purging specified file cache..." -ForegroundColor Cyan
    
    # Complete URLs
    $fullUrls = $FileUrls | ForEach-Object {
        if ($_ -match "^https?://") {
            $_
        } else {
            "https://$Domain$_"
        }
    }
    
    $body = @{ files = $fullUrls } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri $baseUrl -Method Post -Headers $headers -Body $body
        if ($response.success) {
            Write-Host "(+) Purged cache for $($fullUrls.Count) files" -ForegroundColor Green
            return $true
        } else {
            Write-Host "(!) Purge failed: $($response.errors | ConvertTo-Json)" -ForegroundColor Red
            return $false
        }
    }
    catch {
        Write-Host "(!) Request failed: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Main logic
if ($All -or (-not $Files)) {
    Purge-AllCache
} else {
    Purge-Files -FileUrls $Files
}
