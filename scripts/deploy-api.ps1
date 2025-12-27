# PowerShell 脚本：部署博客 API 到服务器
# 使用方法: .\scripts\deploy-api.ps1

$ErrorActionPreference = "Stop"

# ==================== 配置 ====================
$SERVER_HOST = "149.28.118.59"
$SERVER_USER = "linuxuser"
$REMOTE_PATH = "/var/www/blog-source"
# =============================================

Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║           部署博客 API 到服务器                   ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptPath
Set-Location $projectRoot

# 1. 同步源码到服务器
Write-Host "📦 同步源码到服务器..." -ForegroundColor Yellow

# 排除的目录和文件
$excludes = @("node_modules", "dist", ".git", ".env")
$excludeArgs = $excludes | ForEach-Object { "--exclude=$_" }

# 使用 scp 或 rsync (如果安装了 WSL 或 Git Bash)
$rsyncPath = "C:\Program Files\Git\usr\bin\rsync.exe"
if (Test-Path $rsyncPath) {
    & $rsyncPath -avz --delete $excludeArgs "./" "${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/"
} else {
    Write-Host "使用 scp 上传（较慢，建议安装 Git for Windows 使用 rsync）" -ForegroundColor Yellow
    
    # 创建临时目录，排除不需要的文件
    $tempDir = Join-Path $env:TEMP "blog-api-deploy"
    if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force }
    
    # 复制文件到临时目录
    $itemsToCopy = Get-ChildItem -Path $projectRoot -Exclude $excludes
    New-Item -ItemType Directory -Path $tempDir -Force | Out-Null
    $itemsToCopy | Copy-Item -Destination $tempDir -Recurse
    
    # 上传
    scp -r "$tempDir/*" "${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/"
    
    # 清理
    Remove-Item $tempDir -Recurse -Force
}

Write-Host "✓ 源码同步完成" -ForegroundColor Green

# 2. SSH 执行远程命令
Write-Host "🔧 在服务器上安装依赖并启动服务..." -ForegroundColor Yellow

$remoteScript = @"
cd /var/www/blog-source

# 安装依赖
echo '安装 npm 依赖...'
npm install --production

# 检查 PM2
if ! command -v pm2 &> /dev/null; then
    echo '安装 PM2...'
    sudo npm install -g pm2
fi

# 创建日志目录
sudo mkdir -p /var/log/blog-api
sudo chown \$USER:\$USER /var/log/blog-api

# 启动或重启 API 服务
if pm2 list | grep -q 'blog-api'; then
    echo '重启 API 服务...'
    pm2 restart blog-api
else
    echo '启动 API 服务...'
    pm2 start api/ecosystem.config.cjs
    pm2 save
fi

# 显示状态
pm2 status

echo ''
echo 'API 服务已部署完成！'
"@

ssh "${SERVER_USER}@${SERVER_HOST}" $remoteScript

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                  部署完成！                       ║" -ForegroundColor Green
Write-Host "╠══════════════════════════════════════════════════╣" -ForegroundColor Green
Write-Host "║  下一步:                                          ║" -ForegroundColor White
Write-Host "║  1. 复制 .env 文件到服务器                        ║" -ForegroundColor White
Write-Host "║  2. 配置 Nginx 反向代理                           ║" -ForegroundColor White
Write-Host "║  3. 申请 SSL 证书 (如使用子域名)                  ║" -ForegroundColor White
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Green

