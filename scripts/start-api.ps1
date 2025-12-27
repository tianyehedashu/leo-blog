# PowerShell 脚本：启动博客 API 服务
# 使用方法: .\scripts\start-api.ps1

$ErrorActionPreference = "Stop"

# 切换到项目根目录
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot

Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║           博客 API 服务启动脚本                    ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# 检查 .env 文件
if (-not (Test-Path ".env")) {
    Write-Host "⚠️ 未找到 .env 文件，正在从 env.api.example 创建..." -ForegroundColor Yellow
    if (Test-Path "env.api.example") {
        Copy-Item "env.api.example" ".env"
        Write-Host "✓ 已创建 .env 文件，请编辑并填写配置信息" -ForegroundColor Green
        Write-Host ""
        Write-Host "重要配置项：" -ForegroundColor Yellow
        Write-Host "  - BLOG_API_KEY: API 密钥（必填）" -ForegroundColor White
        Write-Host "  - SITE_URL: 站点地址" -ForegroundColor White
        Write-Host "  - DEPLOY_*: 部署配置" -ForegroundColor White
        Write-Host ""
        notepad .env
        exit 0
    } else {
        Write-Host "✗ 未找到 env.api.example 文件" -ForegroundColor Red
        exit 1
    }
}

# 检查依赖
Write-Host "检查依赖..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "正在安装依赖..." -ForegroundColor Yellow
    npm install
}

# 检查必要的依赖
$requiredPackages = @("express", "multer", "sharp", "gray-matter", "dotenv", "cors")
$missingPackages = @()

foreach ($pkg in $requiredPackages) {
    if (-not (Test-Path "node_modules/$pkg")) {
        $missingPackages += $pkg
    }
}

if ($missingPackages.Count -gt 0) {
    Write-Host "正在安装缺失的依赖: $($missingPackages -join ', ')..." -ForegroundColor Yellow
    npm install $missingPackages
}

Write-Host "✓ 依赖检查完成" -ForegroundColor Green
Write-Host ""

# 启动 API 服务
Write-Host "启动 API 服务..." -ForegroundColor Yellow
Write-Host ""

# 开发模式使用 --watch
$devMode = $args -contains "--dev"

if ($devMode) {
    Write-Host "模式: 开发模式（自动重载）" -ForegroundColor Cyan
    npm run api:dev
} else {
    Write-Host "模式: 生产模式" -ForegroundColor Cyan
    npm run api:start
}

