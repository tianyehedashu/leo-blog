# PowerShell 部署脚本
# 包含：图片下载 → 构建 → 部署 → CDN缓存清除

$ErrorActionPreference = "Stop"
$ProjectRoot = $PSScriptRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "          博客自动化部署脚本" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ==================== 1. 下载/更新图片 ====================
Write-Host "[1/4] 检查并下载图片..." -ForegroundColor Yellow

$imageScript = Join-Path $ProjectRoot "scripts\download-images.ps1"
if (Test-Path $imageScript) {
    # 检查是否有新图片需要下载
    $imagesDir = Join-Path $ProjectRoot "public\images\posts"
    $needDownload = $false
    
    # 简单检查：如果目录不存在或为空则下载
    if (-not (Test-Path $imagesDir)) {
        $needDownload = $true
    } else {
        $existingImages = Get-ChildItem -Path $imagesDir -Recurse -File -ErrorAction SilentlyContinue
        if ($existingImages.Count -eq 0) {
            $needDownload = $true
        }
    }
    
    if ($needDownload) {
        Write-Host "    下载缺失的图片..." -ForegroundColor Gray
        & $imageScript
    } else {
        Write-Host "    图片已存在，跳过下载" -ForegroundColor Gray
        Write-Host "    (如需强制更新，运行: .\scripts\download-images.ps1)" -ForegroundColor DarkGray
    }
} else {
    Write-Host "    图片下载脚本不存在，跳过" -ForegroundColor Gray
}

Write-Host ""

# ==================== 2. 构建项目 ====================
Write-Host "[2/4] 构建博客..." -ForegroundColor Yellow

npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[X] 构建失败!" -ForegroundColor Red
    exit 1
}

Write-Host "    构建成功" -ForegroundColor Green
Write-Host ""

# ==================== 3. 部署到服务器 ====================
Write-Host "[3/4] 部署到服务器..." -ForegroundColor Yellow

$server = "linuxuser@149.28.118.59"
$remotePath = "/var/www/blog/"

# 使用 scp 部署
scp -r dist/* "${server}:${remotePath}"

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "[X] 部署失败!" -ForegroundColor Red
    exit 1
}

Write-Host "    部署成功" -ForegroundColor Green
Write-Host ""

# ==================== 4. 清除 CDN 缓存 ====================
Write-Host "[4/4] 清除 CDN 缓存..." -ForegroundColor Yellow

$purgeScript = Join-Path $ProjectRoot "scripts\purge-cdn-cache.ps1"
if (Test-Path $purgeScript) {
    & $purgeScript -All
} else {
    Write-Host "    CDN 脚本不存在，跳过" -ForegroundColor Gray
}

Write-Host ""

# ==================== 完成 ====================
Write-Host "============================================" -ForegroundColor Green
Write-Host "  部署完成!" -ForegroundColor Green
Write-Host "  https://blog.leodennis.top" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
