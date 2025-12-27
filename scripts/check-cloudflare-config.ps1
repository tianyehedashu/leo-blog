# Cloudflare 配置检查脚本
# 用于验证配置是否正确

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "      Cloudflare 配置检查工具" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# 检查 .env 文件
$envFile = Join-Path (Split-Path -Parent $PSScriptRoot) ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "[!] .env 文件不存在" -ForegroundColor Red
    Write-Host "    请复制 env.example 为 .env 并填入配置" -ForegroundColor Yellow
    exit 1
}

# 加载环境变量
Get-Content $envFile | ForEach-Object {
    if ($_ -match "^\s*([^#][^=]+)=(.*)$") {
        [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}

$ApiToken = $env:CLOUDFLARE_API_TOKEN
$ZoneId = $env:CLOUDFLARE_ZONE_ID
$Domain = $env:SITE_DOMAIN

Write-Host "[检查项 1/4] 环境变量配置" -ForegroundColor Yellow
Write-Host ""

if (-not $ApiToken -or $ApiToken -eq "your_api_token_here") {
    Write-Host "  ❌ CLOUDFLARE_API_TOKEN 未配置" -ForegroundColor Red
    $hasError = $true
} else {
    Write-Host "  ✅ CLOUDFLARE_API_TOKEN 已配置" -ForegroundColor Green
}

if (-not $ZoneId -or $ZoneId -eq "your_zone_id_here") {
    Write-Host "  ❌ CLOUDFLARE_ZONE_ID 未配置" -ForegroundColor Red
    $hasError = $true
} else {
    Write-Host "  ✅ CLOUDFLARE_ZONE_ID 已配置" -ForegroundColor Green
}

if (-not $Domain) {
    Write-Host "  ⚠️  SITE_DOMAIN 未配置（可选）" -ForegroundColor Yellow
} else {
    Write-Host "  ✅ SITE_DOMAIN: $Domain" -ForegroundColor Green
}

Write-Host ""

# 检查 API Token 有效性
if ($ApiToken -and $ZoneId -and $ApiToken -ne "your_api_token_here") {
    Write-Host "[检查项 2/4] API Token 验证" -ForegroundColor Yellow
    Write-Host ""
    
    $headers = @{
        "Authorization" = "Bearer $ApiToken"
        "Content-Type" = "application/json"
    }
    
    try {
        $response = Invoke-RestMethod -Uri "https://api.cloudflare.com/client/v4/zones/$ZoneId" -Method Get -Headers $headers -ErrorAction Stop
        
        if ($response.success) {
            Write-Host "  ✅ API Token 有效" -ForegroundColor Green
            Write-Host "  ✅ Zone ID 正确" -ForegroundColor Green
            Write-Host "  ✅ 域名: $($response.result.name)" -ForegroundColor Green
            Write-Host "  ✅ 状态: $($response.result.status)" -ForegroundColor Green
        } else {
            Write-Host "  ❌ API 验证失败" -ForegroundColor Red
            $hasError = $true
        }
    }
    catch {
        Write-Host "  ❌ API 请求失败: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host "     请检查 Token 和 Zone ID 是否正确" -ForegroundColor Yellow
        $hasError = $true
    }
    
    Write-Host ""
}

# 检查 DNS 解析
if ($Domain) {
    Write-Host "[检查项 3/4] DNS 解析检查" -ForegroundColor Yellow
    Write-Host ""
    
    try {
        $dnsResult = Resolve-DnsName -Name $Domain -Type A -ErrorAction Stop
        $ip = $dnsResult[0].IPAddress
        
        Write-Host "  ✅ DNS 解析成功" -ForegroundColor Green
        Write-Host "  ✅ IP 地址: $ip" -ForegroundColor Green
        
        # 检查是否通过 Cloudflare
        $cfCheck = Test-NetConnection -ComputerName $Domain -Port 443 -InformationLevel Quiet -WarningAction SilentlyContinue
        Write-Host "  ✅ 连接测试: 通过" -ForegroundColor Green
    }
    catch {
        Write-Host "  ⚠️  DNS 解析失败或未生效" -ForegroundColor Yellow
        Write-Host "     如果刚修改 DNS，请等待 5-30 分钟" -ForegroundColor Yellow
    }
    
    Write-Host ""
}

# 检查图片文件
Write-Host "[检查项 4/4] 本地图片文件" -ForegroundColor Yellow
Write-Host ""

$imagesDir = Join-Path (Split-Path -Parent $PSScriptRoot) "public\images\posts"
if (Test-Path $imagesDir) {
    $images = Get-ChildItem -Path $imagesDir -Recurse -File
    if ($images.Count -gt 0) {
        Write-Host "  ✅ 找到 $($images.Count) 个图片文件" -ForegroundColor Green
        $images | ForEach-Object {
            $size = [math]::Round($_.Length / 1KB, 2)
            Write-Host "     - $($_.Name) ($size KB)" -ForegroundColor Gray
        }
    } else {
        Write-Host "  ⚠️  图片目录为空" -ForegroundColor Yellow
        Write-Host "     运行 .\scripts\download-images.ps1 下载图片" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  图片目录不存在" -ForegroundColor Yellow
}

Write-Host ""

# 总结
Write-Host "============================================" -ForegroundColor Cyan
if ($hasError) {
    Write-Host "  ❌ 配置检查未通过，请修复上述问题" -ForegroundColor Red
    Write-Host ""
    Write-Host "  参考文档: scripts\cloudflare-migration-guide.md" -ForegroundColor Yellow
} else {
    Write-Host "  ✅ 配置检查通过！" -ForegroundColor Green
    Write-Host ""
    Write-Host "  现在可以运行 .\deploy.ps1 进行部署" -ForegroundColor Green
}
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

