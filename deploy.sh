#!/bin/bash
# 博客自动化部署脚本
# 包含：图片下载 → 构建 → 部署 → CDN缓存清除

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 颜色
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
GRAY='\033[0;90m'
NC='\033[0m'

echo ""
echo -e "${CYAN}============================================"
echo "          博客自动化部署脚本"
echo -e "============================================${NC}"
echo ""

# ==================== 1. 下载/更新图片 ====================
echo -e "${YELLOW}[1/4] 检查并下载图片...${NC}"

if [ -f "scripts/download-images.sh" ]; then
    images_dir="public/images/posts"
    if [ ! -d "$images_dir" ] || [ -z "$(ls -A $images_dir 2>/dev/null)" ]; then
        echo -e "${GRAY}    下载缺失的图片...${NC}"
        bash scripts/download-images.sh
    else
        echo -e "${GRAY}    图片已存在，跳过下载${NC}"
        echo -e "${GRAY}    (如需强制更新，运行: ./scripts/download-images.sh)${NC}"
    fi
else
    echo -e "${GRAY}    图片下载脚本不存在，跳过${NC}"
fi

echo ""

# ==================== 2. 构建项目 ====================
echo -e "${YELLOW}[2/4] 构建博客...${NC}"

npm run build

echo -e "${GREEN}    构建成功${NC}"
echo ""

# ==================== 3. 部署到服务器 ====================
echo -e "${YELLOW}[3/4] 部署到服务器...${NC}"

SERVER="linuxuser@149.28.118.59"
REMOTE_PATH="/var/www/blog/"

rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  dist/ \
    "${SERVER}:${REMOTE_PATH}"

echo -e "${GREEN}    部署成功${NC}"
echo ""

# ==================== 4. 清除 CDN 缓存 ====================
echo -e "${YELLOW}[4/4] 清除 CDN 缓存...${NC}"

# 加载环境变量
if [ -f ".env" ]; then
    export $(grep -v '^#' .env | xargs)
fi

if [ -n "$CLOUDFLARE_API_TOKEN" ] && [ -n "$CLOUDFLARE_ZONE_ID" ]; then
    echo -e "${GRAY}    清除所有 CDN 缓存...${NC}"
    
    response=$(curl -s -X POST "https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/purge_cache" \
        -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
        -H "Content-Type: application/json" \
        --data '{"purge_everything":true}')
    
    if echo "$response" | grep -q '"success":true'; then
        echo -e "${GREEN}    缓存清除成功${NC}"
    else
        echo -e "${RED}    缓存清除失败: $response${NC}"
    fi
else
    echo -e "${GRAY}    未配置 Cloudflare API，跳过缓存清除${NC}"
    echo -e "${GRAY}    (配置方法: 复制 env.example 为 .env 并填入配置)${NC}"
fi

echo ""

# ==================== 完成 ====================
echo -e "${GREEN}============================================"
echo "  部署完成!"
echo "  https://blog.leodennis.top"
echo -e "============================================${NC}"
echo ""
