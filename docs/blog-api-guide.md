# 博客 API 发表文章方案

> **版本**: 2.0.0  
> **更新日期**: 2024-12-27  
> **状态**: ✅ 已实现并测试通过

## 📋 概述

本方案为 Astro 静态博客提供 RESTful API 接口，支持：
- 📝 通过 API 创建/更新/删除文章
- 🖼️ 图片上传与自动优化（WebP 转换、尺寸调整、OG 图片生成）
- 🔍 SEO 自动优化（元数据、结构化数据、Open Graph、Twitter Cards）
- 🚀 **自动构建和部署**（发布即上线，无需手动操作）
- 🔐 Bearer Token 认证保护

## 🌟 核心特性：发布即上线

**推荐方案**：将 API 部署到生产服务器，实现真正的一键发布：

1. 调用 `POST /api/posts` 创建文章
2. **自动构建** Astro 静态页面
3. **自动部署** 到 Web 目录
4. **自动清除** CDN 缓存
5. 文章立即上线！

## 🏗️ 架构设计

### 推荐：服务器端部署（发布即上线）

```
┌─────────────────────────────────────────────────────────────────────┐
│                    服务器端 API 架构（推荐）                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐     ┌──────────────────────────────────────────┐ │
│  │   客户端      │────▶│           生产服务器 (149.28.118.59)     │ │
│  │ (n8n/Cursor) │     │  ┌────────────────────────────────────┐  │ │
│  └──────────────┘     │  │         API 服务 (:3001)            │  │ │
│                       │  │  POST /api/posts                    │  │ │
│                       │  │    ↓                                │  │ │
│                       │  │  1. 写入 MDX 文件                   │  │ │
│                       │  │    ↓                                │  │ │
│                       │  │  2. npm run build                   │  │ │
│                       │  │    ↓                                │  │ │
│                       │  │  3. 复制到 /var/www/blog ←──────────│──│─── Nginx
│                       │  │    ↓                                │  │ │
│                       │  │  4. 清除 CDN 缓存                   │  │ │
│                       │  │    ↓                                │  │ │
│                       │  │  ✅ 文章上线！                       │  │ │
│                       │  └────────────────────────────────────┘  │ │
│                       └──────────────────────────────────────────┘ │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 备选：本地开发模式

```
┌─────────────────────────────────────────────────────────────────────┐
│                        本地 API 架构                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐        │
│  │   客户端      │────▶│   API 服务   │────▶│   文件系统   │        │
│  │ (Postman/App)│     │ (Express.js) │     │ (MDX/图片)   │        │
│  └──────────────┘     └──────┬───────┘     └──────────────┘        │
│                              │                                      │
│                              ▼                                      │
│                       ┌──────────────┐                              │
│                       │  Astro 构建  │                              │
│                       │   npm build  │                              │
│                       └──────┬───────┘                              │
│                              │                                      │
│                              ▼                                      │
│                       ┌──────────────┐     ┌──────────────┐        │
│                       │  SSH/rsync   │────▶│  生产服务器   │        │
│                       │    部署      │     │   Nginx      │        │
│                       └──────────────┘     └──────────────┘        │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

## 📁 新增文件结构

```
D:\myblog\
├── api/                          # API 服务目录
│   ├── server.js                 # Express 服务主文件
│   ├── routes/
│   │   ├── posts.js              # 文章 CRUD 路由
│   │   └── images.js             # 图片上传路由
│   ├── services/
│   │   ├── postService.js        # 文章业务逻辑
│   │   ├── imageService.js       # 图片处理服务
│   │   ├── seoService.js         # SEO 优化服务
│   │   └── buildService.js       # 构建部署服务
│   ├── middleware/
│   │   └── auth.js               # API 认证中间件
│   └── utils/
│       └── slugify.js            # URL slug 生成
├── .env                          # 环境变量配置
└── docs/
    └── blog-api-guide.md         # 本文档
```

---

## 🔐 API 认证

使用 Bearer Token 认证：

```bash
# 请求头
Authorization: Bearer YOUR_API_KEY
```

API Key 在 `.env` 文件中配置：

```env
BLOG_API_KEY=your-secure-api-key-here
BLOG_API_PORT=3001
```

---

## 📚 API 接口文档

### 基础信息

- **Base URL**: `http://localhost:3001/api`
- **Content-Type**: `application/json` (文章) / `multipart/form-data` (图片)

---

### 1. 创建文章（发布即上线）

**POST** `/api/posts`

#### 查询参数（控制自动化行为）

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| autoBuild | boolean | true | 自动构建 Astro |
| autoDeploy | boolean | true | 自动部署到 Web 目录 |
| purgeCache | boolean | true | 自动清除 CDN 缓存 |

**示例 URL：**
- 完整自动化（默认）：`POST /api/posts`
- 仅创建文件，不构建：`POST /api/posts?autoBuild=false`
- 构建但不部署：`POST /api/posts?autoDeploy=false`

#### 请求体

```json
{
  "title": "Google Opal：不止于自动化，重新定义AI工作流开发范式",
  "description": "深入分析 Google Opal 的核心特性...",
  "content": "## 一、Vibe-Coding\n\nOpal最让人惊艳的...",
  "tags": ["AI", "自动化", "Google"],
  "heroImage": "/images/posts/google-opal/banner.png",
  "featured": true,
  "draft": false,
  "slug": "google-opal",
  "seo": {
    "keywords": ["Google Opal", "AI工作流", "自动化"],
    "canonical": "https://blog.leodennis.top/posts/google-opal",
    "ogType": "article"
  }
}
```

#### 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | ✅ | 文章标题 |
| description | string | ✅ | 文章描述（SEO 用） |
| content | string | ✅ | Markdown/MDX 正文内容 |
| tags | string[] | ❌ | 标签数组，默认 [] |
| heroImage | string | ❌ | 封面图路径 |
| featured | boolean | ❌ | 是否精选，默认 false |
| draft | boolean | ❌ | 是否草稿，默认 false（**草稿不会自动构建**） |
| slug | string | ❌ | URL slug，自动从标题生成 |
| seo | object | ❌ | 自定义 SEO 配置 |

#### 响应示例（完整自动化）

```json
{
  "success": true,
  "data": {
    "slug": "google-opal",
    "filePath": "src/content/posts/google-opal.mdx",
    "url": "https://blog.leodennis.top/posts/google-opal",
    "seo": {
      "title": "Google Opal：不止于自动化，重新定义AI工作流开发范式 | Leo Dennis",
      "description": "深入分析 Google Opal 的核心特性...",
      "keywords": ["Google Opal", "AI工作流", "自动化"],
      "structuredData": { ... }
    },
    "build": {
      "success": true,
      "timestamp": "2024-12-27T12:00:00.000Z",
      "mode": "server"
    },
    "deploy": {
      "success": true,
      "timestamp": "2024-12-27T12:00:05.000Z",
      "mode": "server-local",
      "target": "/var/www/blog"
    },
    "cache": {
      "success": true,
      "purgedUrls": ["https://blog.leodennis.top/posts/google-opal", ...]
    }
  },
  "message": "文章创建成功，已自动构建并部署"
}
```

---

### 2. 上传图片

**POST** `/api/images/upload`

#### 请求

- **Content-Type**: `multipart/form-data`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| image | File | ✅ | 图片文件 (jpg/png/webp/gif) |
| postSlug | string | ✅ | 关联的文章 slug |
| filename | string | ❌ | 自定义文件名 |
| optimize | boolean | ❌ | 是否压缩优化，默认 true |

#### cURL 示例

```bash
curl -X POST http://localhost:3001/api/images/upload \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "image=@./banner.png" \
  -F "postSlug=google-opal" \
  -F "filename=banner"
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "filename": "banner.png",
    "path": "/images/posts/google-opal/banner.png",
    "fullPath": "public/images/posts/google-opal/banner.png",
    "size": 245678,
    "dimensions": {
      "width": 1200,
      "height": 630
    },
    "optimized": true
  },
  "message": "图片上传成功"
}
```

---

### 3. 批量上传图片

**POST** `/api/images/upload-batch`

```bash
curl -X POST http://localhost:3001/api/images/upload-batch \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "images=@./img1.png" \
  -F "images=@./img2.png" \
  -F "postSlug=google-opal"
```

---

### 4. 获取文章列表

**GET** `/api/posts`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| draft | boolean | 筛选草稿/已发布 |
| tag | string | 按标签筛选 |
| featured | boolean | 筛选精选文章 |
| limit | number | 返回数量，默认 20 |
| offset | number | 分页偏移 |

#### 响应示例

```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "slug": "google-opal",
        "title": "Google Opal：不止于自动化...",
        "description": "...",
        "pubDate": "2024-12-27",
        "tags": ["AI", "自动化"],
        "featured": true,
        "draft": false
      }
    ],
    "total": 15,
    "hasMore": true
  }
}
```

---

### 5. 获取单篇文章

**GET** `/api/posts/:slug`

```json
{
  "success": true,
  "data": {
    "slug": "google-opal",
    "frontmatter": {
      "title": "Google Opal：不止于自动化...",
      "description": "...",
      "pubDate": "2024-12-27",
      "tags": ["AI", "自动化"],
      "heroImage": "/images/posts/google-opal/banner.png",
      "featured": true
    },
    "content": "## 一、Vibe-Coding\n\n...",
    "images": [
      "/images/posts/google-opal/banner.png",
      "/images/posts/google-opal/templates.png"
    ]
  }
}
```

---

### 6. 更新文章

**PUT** `/api/posts/:slug`

请求体与创建文章相同，仅更新提供的字段。

---

### 7. 删除文章

**DELETE** `/api/posts/:slug`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| deleteImages | boolean | 同时删除关联图片，默认 false |

---

### 8. 触发构建部署

**POST** `/api/build`

手动触发 Astro 构建和部署：

```json
{
  "deploy": true,
  "purgeCache": true
}
```

---

## 🔍 SEO 自动优化

### 自动生成的 SEO 元素

1. **Frontmatter 元数据**
   - title, description 自动截断优化
   - 自动生成 pubDate, updatedDate

2. **结构化数据 (JSON-LD)**
   - Article schema
   - BreadcrumbList schema
   - Author/Publisher 信息

3. **Open Graph 标签**
   - og:title, og:description, og:image
   - og:type, og:url, og:site_name

4. **Twitter Cards**
   - twitter:card, twitter:title
   - twitter:description, twitter:image

### SEO 配置示例

在创建文章时，可以自定义 SEO：

```json
{
  "title": "文章标题",
  "seo": {
    "metaTitle": "自定义 Meta 标题（覆盖默认）",
    "metaDescription": "自定义 Meta 描述",
    "keywords": ["关键词1", "关键词2"],
    "canonical": "https://example.com/canonical-url",
    "noIndex": false,
    "ogImage": "/images/custom-og.png"
  }
}
```

### 生成的结构化数据示例

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Google Opal：不止于自动化，重新定义AI工作流开发范式",
  "description": "深入分析 Google Opal 的核心特性...",
  "image": "https://leodennis.top/images/posts/google-opal/banner.png",
  "datePublished": "2024-12-27T00:00:00+08:00",
  "dateModified": "2024-12-27T00:00:00+08:00",
  "author": {
    "@type": "Person",
    "name": "Leo Dennis",
    "url": "https://leodennis.top/about"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Leo Dennis Blog",
    "logo": {
      "@type": "ImageObject",
      "url": "https://leodennis.top/favicon.svg"
    }
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://leodennis.top/posts/google-opal"
  }
}
```

---

## 🖼️ 图片处理

### 自动优化功能

1. **格式转换**：自动转为 WebP（可配置）
2. **尺寸调整**：自动生成多尺寸版本
3. **压缩优化**：质量压缩（可配置质量参数）
4. **元数据清理**：移除 EXIF 数据

### 图片存储结构

```
public/
└── images/
    └── posts/
        └── {post-slug}/
            ├── banner.png           # 原始图片
            ├── banner.webp          # WebP 版本
            ├── banner-og.png        # OG 图片 (1200x630)
            └── banner-thumb.webp    # 缩略图
```

### 图片 CDN 配置

如果启用了 Cloudflare CDN，API 会自动：
- 返回 CDN 优化的 URL
- 触发 CDN 缓存清除

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd D:\myblog
npm install express multer sharp gray-matter slugify dotenv cors
```

### 2. 配置环境变量

创建 `.env` 文件：

```env
# API 配置
BLOG_API_KEY=your-secure-random-key-here
BLOG_API_PORT=3001

# 站点配置
SITE_URL=https://leodennis.top
SITE_NAME=Leo Dennis Blog
AUTHOR_NAME=Leo Dennis

# 部署配置
DEPLOY_HOST=149.28.118.59
DEPLOY_USER=linuxuser
DEPLOY_PATH=/var/www/blog

# 图片优化
IMAGE_QUALITY=85
IMAGE_MAX_WIDTH=1920
GENERATE_WEBP=true

# Cloudflare (可选)
CLOUDFLARE_ZONE_ID=
CLOUDFLARE_API_TOKEN=
```

### 3. 启动 API 服务

```bash
# 开发模式
npm run api:dev

# 生产模式
npm run api:start
```

### 4. 测试 API

```bash
# 创建文章
curl -X POST http://localhost:3001/api/posts \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "测试文章",
    "description": "这是一篇测试文章",
    "content": "## 标题\n\n正文内容...",
    "tags": ["测试"]
  }'
```

---

## 🔧 高级配置

### 自动部署 Webhook

API 支持配置 Webhook，在文章发布后通知：

```env
WEBHOOK_URL=https://your-webhook.com/notify
WEBHOOK_SECRET=your-webhook-secret
```

### 草稿预览

草稿文章可通过特殊 URL 预览：

```
http://localhost:4321/preview/{slug}?token={preview_token}
```

### 定时发布

支持设置 `pubDate` 为未来时间，API 会：
1. 创建为草稿
2. 到达发布时间自动设为发布状态
3. 触发构建部署

---

## 📊 监控与日志

API 服务会记录：
- 所有请求日志
- 错误日志
- 构建部署日志

日志位置：`api/logs/`

---

## 🛡️ 安全建议

1. **API Key 安全**：使用强随机字符串，定期轮换
2. **HTTPS**：生产环境务必使用 HTTPS
3. **IP 白名单**：可配置允许访问的 IP 列表
4. **请求限制**：默认启用速率限制（100 请求/分钟）

---

## 📝 完整使用示例

### 场景：发布带图片的新文章

```javascript
// 1. 先上传图片
const formData = new FormData();
formData.append('image', bannerFile);
formData.append('postSlug', 'my-new-post');
formData.append('filename', 'banner');

const imageRes = await fetch('http://localhost:3001/api/images/upload', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer YOUR_API_KEY' },
  body: formData
});
const { data: imageData } = await imageRes.json();

// 2. 创建文章
const postRes = await fetch('http://localhost:3001/api/posts', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: '我的新文章',
    description: '这是文章描述',
    content: `![Banner](${imageData.path})\n\n文章正文...`,
    heroImage: imageData.path,
    tags: ['技术', '教程'],
    featured: true
  })
});

// 3. 触发构建部署
await fetch('http://localhost:3001/api/build', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ deploy: true })
});
```

---

## 📞 错误码说明

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 未授权（API Key 无效） |
| 404 | 资源不存在 |
| 409 | 资源冲突（如 slug 重复） |
| 413 | 文件过大 |
| 429 | 请求过于频繁 |
| 500 | 服务器内部错误 |

---

## 🖥️ 服务器部署（推荐）

### 为什么部署到服务器？

| 对比 | 本地运行 | 服务器部署 |
|------|----------|------------|
| 发布流程 | API创建 → 构建 → 传输 → 上线 | API创建 → 构建 → ✅上线 |
| 网络传输 | 需要上传构建结果 | 无需传输 |
| 可用性 | 依赖本地电脑在线 | 24/7 可用 |
| 延迟 | 受本地网络影响 | 服务器本地操作，毫秒级 |

### 部署架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                        服务器部署架构                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  互联网 ──▶ Cloudflare CDN ──▶ Nginx (443)                         │
│                                     │                               │
│                                     ├──▶ /api/* → Node.js API (3001)│
│                                     │                               │
│                                     └──▶ /* → 静态博客 (/var/www/blog)│
│                                                                     │
│  API 内部流程：                                                      │
│  POST /api/posts → 写入 MDX → npm build → 复制到 /var/www/blog     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 一键部署

```powershell
# Windows PowerShell
.\scripts\deploy-full.ps1
```

部署脚本会自动：
1. ✅ 同步完整项目到服务器
2. ✅ 安装生产依赖
3. ✅ 配置环境变量（生成 API Key）
4. ✅ 使用 PM2 启动 API 服务
5. ✅ 配置开机自启

### 手动部署步骤

如需手动部署，按以下步骤操作：

#### 1. 上传项目

```bash
# 在本地执行
rsync -avz --exclude 'node_modules' --exclude '.git' --exclude 'dist' \
  D:/myblog/ linuxuser@149.28.118.59:/home/linuxuser/myblog/
```

#### 2. 服务器配置

```bash
# SSH 登录服务器
ssh linuxuser@149.28.118.59

# 进入项目目录
cd /home/linuxuser/myblog

# 安装依赖
npm install --production

# 创建环境配置
cat > .env << 'EOF'
BLOG_API_KEY=your-secure-api-key-here
BLOG_API_PORT=3001
SITE_URL=https://blog.leodennis.top
DEPLOY_MODE=server
WEB_ROOT=/var/www/blog
EOF

# 启动服务
pm2 start api/server.js --name blog-api
pm2 save
pm2 startup
```

#### 3. Nginx 配置

在博客的 Nginx 配置中添加 API 代理：

```nginx
# /etc/nginx/sites-available/blog.leodennis.top
server {
    listen 443 ssl http2;
    server_name blog.leodennis.top;
    
    # SSL 配置...
    
    # 静态博客
    root /var/www/blog;
    index index.html;
    
    # API 代理
    location /api {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 20M;
        
        # 超时设置（构建可能需要较长时间）
        proxy_connect_timeout 60s;
        proxy_send_timeout 120s;
        proxy_read_timeout 120s;
    }
    
    # 其他配置...
}
```

```bash
# 重载 Nginx
sudo nginx -t && sudo systemctl reload nginx
```

### PM2 常用命令

```bash
pm2 status              # 查看状态
pm2 logs blog-api       # 查看日志
pm2 restart blog-api    # 重启服务
pm2 stop blog-api       # 停止服务
pm2 monit               # 监控面板
```

### 安全建议

1. **IP 白名单**：在 Nginx 中限制访问 IP
2. **强 API Key**：使用 32+ 字符随机字符串
3. **HTTPS Only**：禁用 HTTP 访问
4. **请求限流**：已在 Nginx 配置中启用

---

## 📂 项目文件结构

```
D:\myblog\
├── api/                          # API 服务目录
│   ├── server.js                 # Express 服务主文件
│   ├── test-api.js               # API 测试脚本
│   ├── ecosystem.config.cjs      # PM2 进程管理配置
│   ├── nginx-api.conf            # Nginx 反向代理配置
│   ├── routes/
│   │   ├── posts.js              # 文章 CRUD 路由
│   │   ├── images.js             # 图片上传路由
│   │   └── build.js              # 构建部署路由
│   ├── services/
│   │   ├── postService.js        # 文章业务逻辑
│   │   ├── imageService.js       # 图片处理服务
│   │   ├── seoService.js         # SEO 优化服务
│   │   └── buildService.js       # 构建部署服务
│   ├── middleware/
│   │   ├── auth.js               # API 认证中间件
│   │   ├── errorHandler.js       # 错误处理
│   │   └── logger.js             # 请求日志
│   └── utils/
│       └── slugify.js            # URL slug 生成
├── scripts/
│   ├── start-api.ps1             # 启动 API 脚本 (本地)
│   ├── publish-post.ps1          # 命令行发布文章
│   ├── deploy-api.ps1            # 部署 API 到服务器 (Windows)
│   └── deploy-api.sh             # 部署 API 到服务器 (Linux/Mac)
├── env.api.example               # 环境变量示例
└── docs/
    └── blog-api-guide.md         # 本文档
```

---

## 🎯 NPM 脚本

在 `package.json` 中已添加以下脚本：

```bash
# 开发模式启动 API（自动重载）
npm run api:dev

# 生产模式启动 API
npm run api:start

# 运行 API 测试
npm run api:test
```

---

## 💻 PowerShell 快捷脚本

### 启动 API 服务

```powershell
.\scripts\start-api.ps1        # 生产模式
.\scripts\start-api.ps1 --dev  # 开发模式
```

### 命令行发布文章

```powershell
.\scripts\publish-post.ps1 `
  -Title "文章标题" `
  -ContentFile ".\content.md" `
  -Description "文章描述" `
  -Tags @("标签1", "标签2") `
  -Featured `
  -Deploy
```

---

## 🔗 相关文档

- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [MDX 文档](https://mdxjs.com/)
- [Sharp 图片处理](https://sharp.pixelplumbing.com/)

