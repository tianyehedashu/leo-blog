#!/bin/bash
# 部署博客 API 到服务器
# 使用方法: ./scripts/deploy-api.sh

set -e

# ==================== 配置 ====================
SERVER_HOST="149.28.118.59"
SERVER_USER="linuxuser"
REMOTE_PATH="/var/www/blog-source"
# =============================================

echo "╔══════════════════════════════════════════════════╗"
echo "║           部署博客 API 到服务器                   ║"
echo "╚══════════════════════════════════════════════════╝"
echo ""

# 1. 同步 API 源码
echo "📦 同步源码到服务器..."
rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude 'dist' \
    --exclude '.git' \
    --exclude '.env' \
    ./ \
    ${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/

# 2. 在服务器上执行安装和启动
echo "🔧 在服务器上安装依赖并启动服务..."
ssh ${SERVER_USER}@${SERVER_HOST} << 'ENDSSH'
    cd /var/www/blog-source
    
    # 安装依赖
    echo "安装 npm 依赖..."
    npm install --production
    
    # 检查 PM2
    if ! command -v pm2 &> /dev/null; then
        echo "安装 PM2..."
        sudo npm install -g pm2
    fi
    
    # 创建日志目录
    sudo mkdir -p /var/log/blog-api
    sudo chown $USER:$USER /var/log/blog-api
    
    # 启动或重启 API 服务
    if pm2 list | grep -q "blog-api"; then
        echo "重启 API 服务..."
        pm2 restart blog-api
    else
        echo "启动 API 服务..."
        pm2 start api/ecosystem.config.cjs
        pm2 save
        # 设置开机自启
        sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER
    fi
    
    # 显示状态
    pm2 status
    
    echo ""
    echo "✅ API 服务已部署完成！"
    echo "   内部地址: http://127.0.0.1:3001"
    echo "   请配置 Nginx 反向代理以启用外部访问"
ENDSSH

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║                  部署完成！                       ║"
echo "╠══════════════════════════════════════════════════╣"
echo "║  下一步:                                          ║"
echo "║  1. 复制 .env 文件到服务器                        ║"
echo "║  2. 配置 Nginx 反向代理                           ║"
echo "║  3. 申请 SSL 证书 (如使用子域名)                  ║"
echo "╚══════════════════════════════════════════════════╝"

