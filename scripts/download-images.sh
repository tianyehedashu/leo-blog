#!/bin/bash
# 博客图片下载脚本 (Linux/Mac)
# 用于下载外部图片到本地，避免访问问题

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
MAGENTA='\033[0;35m'
NC='\033[0m'

# 图片配置 - 实际的图片URL
declare -A IMAGES
IMAGES["google-opal/banner.png"]="https://storage.googleapis.com/gweb-developer-goog-blog-assets/images/Banner_1600_x_476_px_Version_1_Purple_bg.original.png"
IMAGES["google-opal/templates.png"]="https://storage.googleapis.com/gweb-developer-goog-blog-assets/images/Just_Gallery.original.png"

download_image() {
    local url=$1
    local output_path=$2
    local full_path="$PROJECT_ROOT/public/images/posts/$output_path"
    local dir=$(dirname "$full_path")
    
    # 创建目录
    if [ ! -d "$dir" ]; then
        mkdir -p "$dir"
        echo -e "${GREEN}[+] 创建目录: $dir${NC}"
    fi
    
    echo -e "${CYAN}[*] 下载: $url${NC}"
    echo -e "    保存到: $full_path"
    
    # 使用 curl 下载
    if curl -fsSL -A "Mozilla/5.0" -o "$full_path" "$url"; then
        local size=$(du -k "$full_path" | cut -f1)
        echo -e "${GREEN}[+] 完成! 大小: ${size} KB${NC}"
        return 0
    else
        echo -e "${RED}[!] 下载失败${NC}"
        return 1
    fi
}

main() {
    echo ""
    echo -e "${YELLOW}========================================"
    echo "       博客图片下载工具"
    echo -e "========================================${NC}"
    echo ""
    echo "项目根目录: $PROJECT_ROOT"
    echo ""
    
    success_count=0
    fail_count=0
    
    for key in "${!IMAGES[@]}"; do
        echo -e "${MAGENTA}[文章] $(dirname $key)${NC}"
        echo "----------------------------------------"
        if download_image "${IMAGES[$key]}" "$key"; then
            ((success_count++))
        else
            ((fail_count++))
        fi
        echo ""
    done
    
    echo -e "${YELLOW}========================================"
    if [ $fail_count -eq 0 ]; then
        echo -e "${GREEN}下载完成: 成功 $success_count, 失败 $fail_count${NC}"
    else
        echo -e "${YELLOW}下载完成: 成功 $success_count, 失败 $fail_count${NC}"
    fi
    echo -e "${YELLOW}========================================${NC}"
}

main
