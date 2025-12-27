# 完整部署脚本：将博客项目（含 API）部署到服务器
# 使用方法: .\scripts\deploy-full.ps1

param(
    [string]$Server = "linuxuser@149.28.118.59",
    [string]$RemotePath = "/home/linuxuser/myblog",
    [string]$WebRoot = "/var/www/blog",
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "    博客完整部署（含 API 服务）" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "目标服务器: $Server" -ForegroundColor Gray
Write-Host "项目路径: $RemotePath" -ForegroundColor Gray
Write-Host "Web 目录: $WebRoot" -ForegroundColor Gray
Write-Host ""

# ==================== 1. 同步项目源码 ====================
Write-Host "[1/4] 同步项目源码到服务器..." -ForegroundColor Yellow

# 排除不需要的目录
$excludeList = @(
    "node_modules",
    ".git",
    "dist",
    ".env",
    "*.log"
)

$excludeArgs = ($excludeList | ForEach-Object { "--exclude='$_'" }) -join " "

# 使用 rsync 同步（通过 SSH）
$rsyncCmd = "rsync -avz --delete $excludeArgs `"$ProjectRoot/`" `"${Server}:${RemotePath}/`""
Write-Host "    执行: rsync..." -ForegroundColor Gray

# PowerShell 中执行 rsync（需要 Git Bash 或 WSL）
$result = & bash -c $rsyncCmd 2>&1
if ($LASTEXITCODE -ne 0) {
    # 尝试使用 scp
    Write-Host "    rsync 失败，尝试 scp..." -ForegroundColor Yellow
    
    # 创建临时压缩包
    $tempZip = "$env:TEMP\myblog-deploy.zip"
    Compress-Archive -Path "$ProjectRoot\*" -DestinationPath $tempZip -Force -CompressionLevel Fastest
    
    # 上传并解压
    scp $tempZip "${Server}:/tmp/myblog-deploy.zip"
    ssh $Server "rm -rf $RemotePath/* && unzip -o /tmp/myblog-deploy.zip -d $RemotePath && rm /tmp/myblog-deploy.zip"
    
    Remove-Item $tempZip -Force
}

Write-Host "    源码同步完成" -ForegroundColor Green
Write-Host ""

# ==================== 2. 安装依赖 ====================
Write-Host "[2/4] 安装服务器依赖..." -ForegroundColor Yellow

ssh $Server @"
cd $RemotePath
npm install --production
cd api
npm install --production 2>/dev/null || true
"@

Write-Host "    依赖安装完成" -ForegroundColor Green
Write-Host ""

# ==================== 3. 配置环境变量 ====================
Write-Host "[3/4] 配置服务器环境..." -ForegroundColor Yellow

# 检查是否存在 .env 文件
$envExists = ssh $Server "test -f $RemotePath/.env && echo 'yes' || echo 'no'"
if ($envExists -eq "no") {
    Write-Host "    创建 .env 配置文件..." -ForegroundColor Gray
    
    # 生成随机 API Key
    $apiKey = -join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | ForEach-Object {[char]$_})
    
    ssh $Server @"
cat > $RemotePath/.env << 'EOF'
# API 配置
BLOG_API_KEY=$apiKey
BLOG_API_PORT=3001

# 站点配置
SITE_URL=https://blog.leodennis.top
SITE_NAME=Leo's Blog
AUTHOR_NAME=Leo

# 部署模式：server = 服务器本地部署
DEPLOY_MODE=server
WEB_ROOT=$WebRoot

# Cloudflare (可选)
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_API_TOKEN=
EOF
"@
    
    Write-Host "    API Key: $apiKey" -ForegroundColor Magenta
    Write-Host "    请保存此 API Key！" -ForegroundColor Red
} else {
    Write-Host "    .env 已存在，跳过" -ForegroundColor Gray
}

Write-Host ""

# ==================== 4. 启动/重启 API 服务 ====================
Write-Host "[4/4] 启动 API 服务..." -ForegroundColor Yellow

ssh $Server @"
cd $RemotePath

# 安装 PM2（如果没有）
which pm2 > /dev/null 2>&1 || npm install -g pm2

# 停止旧服务
pm2 delete blog-api 2>/dev/null || true

# 启动新服务
pm2 start api/server.js --name blog-api --node-args="--experimental-modules"

# 保存并设置开机启动
pm2 save
pm2 startup 2>/dev/null || true

# 显示状态
pm2 status blog-api
"@

Write-Host "    API 服务已启动" -ForegroundColor Green
Write-Host ""

# ==================== 完成 ====================
Write-Host "============================================" -ForegroundColor Green
Write-Host "  部署完成！" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "API 地址: http://149.28.118.59:3001/api" -ForegroundColor Cyan
Write-Host "博客地址: https://blog.leodennis.top" -ForegroundColor Cyan
Write-Host ""
Write-Host "管理命令 (在服务器上执行):" -ForegroundColor Gray
Write-Host "  pm2 logs blog-api    # 查看日志" -ForegroundColor Gray
Write-Host "  pm2 restart blog-api # 重启服务" -ForegroundColor Gray
Write-Host "  pm2 monit            # 监控面板" -ForegroundColor Gray
Write-Host ""

