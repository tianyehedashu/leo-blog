# 博客图片本地化与 CDN 方案

## 背景

外部图片（如 Google 官方博客图片）可能存在以下问题：
- 国内访问受限或速度慢
- 外部链接可能失效
- 依赖第三方服务稳定性

本方案通过将图片下载到本地并配合 **Cloudflare CDN** 加速来解决这些问题。

---

## 方案架构

```
外部图片 URL
     ↓
[下载脚本] download-images.ps1
     ↓
public/images/posts/{文章名}/{图片名}
     ↓
[构建部署] deploy.ps1
     ↓
服务器 + Cloudflare CDN
     ↓
全球用户快速访问
```

---

## 目录结构

```
myblog/
├── public/
│   └── images/
│       └── posts/
│           └── google-opal/
│               ├── banner.png
│               └── templates.png
├── scripts/
│   ├── download-images.ps1           # 图片下载脚本 (Windows)
│   ├── download-images.sh            # 图片下载脚本 (Linux/Mac)
│   ├── purge-cdn-cache.ps1           # CDN缓存清除脚本
│   └── cloudflare-setup.md           # Cloudflare配置指南
├── env.example                       # 环境变量模板
├── deploy.ps1                        # 一键部署脚本 (Windows)
├── deploy.sh                         # 一键部署脚本 (Linux/Mac)
└── docs/
    └── image-cdn-guide.md            # 本文档
```

---

## 快速开始

### 一键部署（推荐）

配置好 Cloudflare 后，只需一条命令完成所有操作：

```powershell
# Windows
.\deploy.ps1

# Linux/Mac
./deploy.sh
```

脚本会自动完成：
1. 检查并下载缺失的图片
2. 构建博客
3. 部署到服务器
4. 清除 CDN 缓存

### 单独操作

**下载图片：**
```powershell
.\scripts\download-images.ps1
```

**清除 CDN 缓存：**
```powershell
.\scripts\purge-cdn-cache.ps1 -All
```

### 文章中使用本地图片

```markdown
![图片描述](/images/posts/google-opal/banner.png)
```

### 添加新图片

编辑 `scripts/download-images.ps1`，在 `$ImageConfig` 中添加：

```powershell
$ImageConfig = @{
    "文章目录名" = @(
        @{
            Url = "https://example.com/image.png"
            FileName = "图片名.png"
        }
    )
}
```

---

## Cloudflare CDN 配置

详细配置步骤请参考 [scripts/cloudflare-setup.md](../scripts/cloudflare-setup.md)

### 快速配置步骤

1. **注册 Cloudflare** → 添加站点 `leodennis.top`
2. **修改 DNS** → 去域名注册商改 nameserver
3. **配置 DNS 记录** → 开启橙色云朵（代理）
4. **获取 API Token** → 用于自动清除缓存
5. **配置环境变量** → 复制 `env.example` 为 `.env`

### 环境变量配置

```bash
# 复制模板
cp env.example .env

# 编辑填入你的配置
CLOUDFLARE_API_TOKEN=你的Token
CLOUDFLARE_ZONE_ID=你的ZoneID
SITE_DOMAIN=blog.leodennis.top
```

### 验证 CDN 生效

```bash
curl -I https://blog.leodennis.top/images/posts/google-opal/banner.png
```

看到 `cf-cache-status: HIT` 表示 CDN 生效

---

## Nginx 缓存配置

如果使用自己的服务器，添加以下 Nginx 配置：

```nginx
# 图片缓存配置
location ~* \.(png|jpg|jpeg|gif|webp|svg|ico)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
    add_header X-Content-Type-Options nosniff;
    
    # 开启 gzip（对于 SVG）
    gzip on;
    gzip_types image/svg+xml;
}

# 防盗链（可选）
location /images/ {
    valid_referers none blocked your-domain.com *.your-domain.com;
    if ($invalid_referer) {
        return 403;
    }
}
```

---

## 自动化工作流

### GitHub Actions 示例

创建 `.github/workflows/sync-images.yml`：

```yaml
name: Sync Images

on:
  push:
    paths:
      - 'scripts/download-images.*'
  workflow_dispatch:

jobs:
  download:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Download images
        run: |
          chmod +x scripts/download-images.sh
          ./scripts/download-images.sh
          
      - name: Commit changes
        run: |
          git config user.name github-actions
          git config user.email github-actions@github.com
          git add public/images/
          git diff --staged --quiet || git commit -m "chore: update images"
          git push
```

---

## 图片优化建议

1. **格式选择**
   - 照片类：WebP > JPEG
   - 图标/截图：PNG / SVG
   - 动图：WebP > GIF

2. **压缩工具**
   - [Squoosh](https://squoosh.app/) - 在线压缩
   - [ImageOptim](https://imageoptim.com/) - Mac 本地
   - `sharp` / `imagemin` - Node.js 自动化

3. **响应式图片**
```html
<picture>
  <source srcset="/images/banner.webp" type="image/webp">
  <img src="/images/banner.png" alt="描述">
</picture>
```

---

## 常见问题

**Q: 图片下载失败怎么办？**

A: 可能是网络问题，尝试：
- 使用代理：取消脚本中代理相关的注释
- 手动下载：直接在浏览器打开链接下载

**Q: 如何批量压缩图片？**

A: 安装 sharp 后运行：
```bash
npx sharp-cli -i public/images/**/*.png -o public/images/ -f webp -q 80
```

**Q: 图片路径在开发和生产环境不一致？**

A: Astro 会自动处理 `public/` 目录下的静态资源，路径统一使用 `/images/...`

---

## 参考链接

- [Cloudflare 文档](https://developers.cloudflare.com/cache/)
- [Astro 图片优化](https://docs.astro.build/en/guides/images/)
- [jsDelivr CDN](https://www.jsdelivr.com/)

