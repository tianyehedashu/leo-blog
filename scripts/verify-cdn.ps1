# Cloudflare CDN 验证脚本
# 快速验证 CDN 是否生效

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "      Cloudflare CDN 验证工具" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$domain = "blog.leodennis.top"

Write-Host "[1/3] 检查 DNS 解析..." -ForegroundColor Yellow
try {
    $dnsResult = Resolve-DnsName -Name $domain -Type A -ErrorAction Stop
    $ip = $dnsResult[0].IPAddress
    Write-Host "  ✅ DNS 解析成功: $domain → $ip" -ForegroundColor Green
} catch {
    Write-Host "  ❌ DNS 解析失败" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[2/3] 检查 Cloudflare CDN..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "https://$domain" -Method Head -UseBasicParsing -ErrorAction Stop
    
    $hasCF = $false
    $cfRay = $null
    $server = $null
    
    if ($response.Headers['cf-ray']) {
        $cfRay = $response.Headers['cf-ray']
        $hasCF = $true
    }
    
    if ($response.Headers['server']) {
        $server = $response.Headers['server']
        if ($server -match 'cloudflare') {
            $hasCF = $true
        }
    }
    
    if ($hasCF) {
        Write-Host "  ✅ Cloudflare CDN 已生效！" -ForegroundColor Green
        if ($cfRay) {
            Write-Host "  ✅ CF-Ray: $cfRay" -ForegroundColor Gray
        }
        if ($server) {
            Write-Host "  ✅ Server: $server" -ForegroundColor Gray
        }
        if ($response.Headers['cf-cache-status']) {
            Write-Host "  ✅ Cache Status: $($response.Headers['cf-cache-status'])" -ForegroundColor Gray
        }
    } else {
        Write-Host "  ❌ 未检测到 Cloudflare CDN" -ForegroundColor Red
        Write-Host "     请检查 DNS 记录是否开启了代理（橙色云朵）" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ❌ 请求失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[3/3] 检查环境变量..." -ForegroundColor Yellow
$envFile = Join-Path (Split-Path -Parent $PSScriptRoot) ".env"
if (Test-Path $envFile) {
    $token = (Get-Content $envFile | Where-Object { $_ -match '^CLOUDFLARE_API_TOKEN=' } | ForEach-Object { $_ -replace 'CLOUDFLARE_API_TOKEN=', '' })
    $zoneId = (Get-Content $envFile | Where-Object { $_ -match '^CLOUDFLARE_ZONE_ID=' } | ForEach-Object { $_ -replace 'CLOUDFLARE_ZONE_ID=', '' })
    
    if ($token -and $token -ne "your_api_token_here") {
        Write-Host "  ✅ API Token 已配置" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  API Token 未配置" -ForegroundColor Yellow
    }
    
    if ($zoneId -and $zoneId -ne "your_zone_id_here") {
        Write-Host "  ✅ Zone ID 已配置: $zoneId" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Zone ID 未配置" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  .env 文件不存在" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  ✅ CDN 验证完成！" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

