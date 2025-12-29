# 现代博客架构方案 - blog.leodennis.top

> **EDITORIAL TERMINAL** - 瑞士设计精准度 + 终端美学 + 杂志编辑风格

## 📋 目录

1. [技术栈选型](#-技术栈选型)
2. [架构设计](#️-架构设计)
3. [项目结构](#-项目结构)
4. [核心配置文件](#️-核心配置文件)
5. [设计系统](#-设计系统)
6. [核心组件](#-核心组件)
7. [管理API服务](#-管理api服务)
8. [部署流程](#-部署流程)
9. [性能指标](#-性能指标)
10. [已实现功能](#-已实现功能)

---

## 🚀 技术栈选型

### 核心方案：Astro 5 + Tailwind CSS + React Islands + MDX

```
┌─────────────────────────────────────────────────────────────────┐
│                    2025 博客技术栈                               │
├─────────────────────────────────────────────────────────────────┤
│  Framework    │ Astro 5.1 (Islands Architecture)                │
│  Styling      │ Tailwind CSS 3.4 + 自定义设计系统               │
│  Content      │ MDX 4.0 (Markdown + JSX Components)             │
│  Animation    │ View Transitions API (原生)                      │
│  Deploy       │ Self-hosted Nginx + Cloudflare CDN              │
│  Type Safety  │ TypeScript 5.7 + Zod Schema                     │
│  API          │ Express 4.18 (管理API服务)                       │
│  Fonts        │ Geist + Instrument Serif + JetBrains Mono       │
└─────────────────────────────────────────────────────────────────┘
```

### 为什么选择 Astro 5？

#### vs Hugo/Jekyll（传统静态生成器）

| 特性 | Astro 5 | Hugo |
|------|---------|------|
| 组件化 | ✅ React/Vue/Svelte | ❌ 模板语法 |
| 类型安全 | ✅ TypeScript原生 | ❌ 无 |
| 交互性 | ✅ Islands按需水化 | ❌ 纯静态 |
| 热更新 | ✅ HMR | ⚠️ 慢 |
| 生态 | ✅ npm生态 | ⚠️ 有限 |

#### vs Next.js（全栈框架）

| 特性 | Astro 5 | Next.js 14 |
|------|---------|------------|
| Bundle大小 | ✅ 0KB JS默认 | ⚠️ ~80KB基础 |
| 内容优先 | ✅ 专为内容设计 | ⚠️ 通用框架 |
| 学习曲线 | ✅ 简单 | ⚠️ 复杂 |
| 自托管 | ✅ 简单 | ⚠️ 需要Node |

#### Astro 5 核心优势

1. **Islands Architecture**：只有交互组件加载JS，博客首页可以0KB JS
2. **Content Collections**：类型安全的内容管理，编译时校验
3. **View Transitions**：原生页面过渡动画，无需额外库
4. **多框架支持**：可混用React/Vue/Svelte组件
5. **极致性能**：Lighthouse 100分开箱即用

---

## 🏗️ 架构设计

```
┌────────────────────────────────────────────────────────────────────┐
│                         用户访问层                                  │
│              https://blog.leodennis.top (静态博客)                  │
│              https://api.leodennis.top (管理API)                    │
└──────────────────────────┬─────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────────┐
│                      CDN层 (Cloudflare)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                │
│  │ 全球边缘缓存 │  │ DDoS防护   │  │ 图片优化    │                │
│  └─────────────┘  └─────────────┘  └─────────────┘                │
└──────────────────────────┬─────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────────┐
│                   应用服务层 (Nginx)                               │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                    149.28.118.59                             │  │
│  │  • HTTP/2 + HTTP/3 (QUIC)                                   │  │
│  │  • Gzip压缩                                                  │  │
│  │  • 智能缓存策略                                              │  │
│  │  • SSL/TLS 1.3                                              │  │
│  └─────────────────────────────────────────────────────────────┘  │
└───────────┬───────────────────────────────┬─────────────────────────┘
            │                               │
            ▼                               ▼
┌───────────────────────────┐  ┌────────────────────────────────────┐
│     静态资源层             │  │      API服务层 (Express)           │
│  ┌─────────────────────┐  │  │  ┌──────────────────────────────┐  │
│  │  /var/www/blog/     │  │  │  │  Port: 3001                  │  │
│  │  ├── index.html     │  │  │  │  • 文章CRUD API              │  │
│  │  ├── posts/         │  │  │  │  • 图片上传/处理             │  │
│  │  ├── _astro/        │  │  │  │  • 自动构建部署             │  │
│  │  ├── rss.xml        │  │  │  │  • 管理后台 (admin.html)    │  │
│  │  └── sitemap.xml    │  │  │  └──────────────────────────────┘  │
│  └─────────────────────┘  │  └────────────────────────────────────┘
└───────────────────────────┘
```

---

## 📁 项目结构

```
D:\myblog\
├── src/
│   ├── components/           # UI组件
│   │   ├── Header.astro     # 导航栏（固定定位+滚动效果）
│   │   ├── Footer.astro     # 页脚
│   │   ├── PostCard.astro   # 文章卡片
│   │   ├── PostNavigation.astro  # 文章导航（上一篇/下一篇）
│   │   ├── RelatedPosts.astro    # 相关文章推荐
│   │   ├── ShareButtons.astro    # 社交分享按钮
│   │   └── ThemeToggle.tsx  # 主题切换（React Island）
│   │
│   ├── layouts/             # 布局模板
│   │   ├── Layout.astro     # 基础布局（完整SEO、结构化数据）
│   │   └── Post.astro       # 文章布局（导航、相关文章）
│   │
│   ├── pages/               # 路由页面
│   │   ├── index.astro      # 首页（Hero区域+精选文章）
│   │   ├── posts/
│   │   │   ├── index.astro  # 文章列表（分类筛选）
│   │   │   └── [...slug].astro  # 动态文章页
│   │   ├── about.astro      # 关于页
│   │   └── rss.xml.ts       # RSS生成
│   │
│   ├── content/             # 内容目录（类型安全）
│   │   ├── config.ts        # 内容Schema定义（含分类系统）
│   │   └── posts/           # Markdown/MDX文章
│   │
│   ├── styles/              # 样式
│   │   └── globals.css      # 全局样式 + Tailwind + 设计系统
│   │
│   └── lib/                 # 工具函数
│       └── utils.ts         # 日期格式化、工具函数
│
├── api/                     # 管理API服务（Express）
│   ├── server.js           # API服务器入口
│   ├── routes/             # 路由
│   ├── services/           # 业务逻辑
│   ├── middleware/         # 中间件
│   └── public/
│       └── admin.html      # 管理后台
│
├── scripts/                 # 自动化脚本
│   ├── quick-deploy.js     # 快速部署脚本
│   └── download-images.sh  # 图片下载
│
├── public/                  # 静态资源
│   ├── favicon.svg
│   ├── og-image.svg        # 社交分享图
│   └── images/posts/       # 文章图片
│
├── astro.config.mjs         # Astro配置
├── tailwind.config.mjs      # Tailwind配置
├── tsconfig.json            # TypeScript配置
├── deploy.sh                # 完整部署脚本
├── UI-DESIGN-SYSTEM.md      # UI设计规范文档 ⭐
└── package.json
```

---

## ⚙️ 核心配置文件

### 1. astro.config.mjs

```javascript
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://blog.leodennis.top',
  
  integrations: [
    mdx(),
    sitemap(),
    tailwind({ applyBaseStyles: false }),
    react(),
  ],
  
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true,
    },
  },
  
  output: 'static',
});
```

### 2. Content Schema (src/content/config.ts)

```typescript
import { defineCollection, z } from 'astro:content';

// 博客分类定义（6个分类）
export const CATEGORIES = {
  tech: { name: '技术', slug: 'tech', description: '编程、开发、技术教程', icon: '💻' },
  ai: { name: 'AI', slug: 'ai', description: '人工智能、机器学习、大模型', icon: '🤖' },
  life: { name: '生活', slug: 'life', description: '生活随笔、感悟', icon: '🌿' },
  tools: { name: '工具', slug: 'tools', description: '效率工具、软件推荐', icon: '🛠️' },
  tutorial: { name: '教程', slug: 'tutorial', description: '详细教程、指南', icon: '📚' },
  thoughts: { name: '思考', slug: 'thoughts', description: '观点、思考、评论', icon: '💭' },
} as const;

export type CategorySlug = keyof typeof CATEGORIES;

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    category: z.enum(['tech', 'ai', 'life', 'tools', 'tutorial', 'thoughts']).default('tech'),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };
```

### 3. tailwind.config.mjs

```javascript
import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'Noto Sans SC', ...defaultTheme.fontFamily.sans],
        serif: ['Instrument Serif', 'Noto Serif SC', ...defaultTheme.fontFamily.serif],
        mono: ['JetBrains Mono', 'SF Mono', ...defaultTheme.fontFamily.mono],
      },
      
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  
  plugins: [
    require('@tailwindcss/typography'),
    require('tailwindcss-animate'),
  ],
};
```

### 4. package.json

```json
{
  "name": "leodennis-blog",
  "type": "module",
  "version": "1.0.0",
  "scripts": {
    "dev": "astro dev",
    "start": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "astro": "astro",
    "api:dev": "node --watch api/server.js",
    "api:start": "node api/server.js",
    "api:test": "node api/test-api.js",
    "deploy": "node scripts/quick-deploy.js"
  },
  "dependencies": {
    "@astrojs/mdx": "^4.0.2",
    "@astrojs/react": "^4.1.2",
    "@astrojs/rss": "^4.0.14",
    "@astrojs/sitemap": "^3.2.1",
    "@astrojs/tailwind": "^5.1.3",
    "astro": "^5.1.1",
    "clsx": "^2.1.1",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "gray-matter": "^4.0.3",
    "multer": "^1.4.5-lts.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "sharp": "^0.33.2",
    "tailwind-merge": "^2.6.0",
    "tailwindcss": "^3.4.17",
    "tailwindcss-animate": "^1.0.7"
  },
  "devDependencies": {
    "@tailwindcss/typography": "^0.5.15",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "typescript": "^5.7.2"
  }
}
```

---

## 🎨 设计系统

> **详细规范请参阅 [UI-DESIGN-SYSTEM.md](./UI-DESIGN-SYSTEM.md)**

### 设计理念

| 原则 | 描述 |
|------|------|
| **简约克制** | 避免过度装饰，让内容成为主角 |
| **专业优雅** | 杂志级排版质量，注重细节 |
| **功能优先** | 每个视觉元素都应有其存在的意义 |
| **一致性** | 全站统一的视觉语言和交互模式 |

### 颜色系统

采用 HSL 颜色模式，支持亮色/暗黑模式切换：

#### 亮色模式

```css
:root {
  --background: 0 0% 100%;        /* #ffffff */
  --foreground: 222 47% 11%;      /* #0f172a */
  --primary: 160 84% 39%;         /* #10b981 翠绿色 */
  --accent: 24 95% 53%;           /* #f97316 橙色 */
  --muted-foreground: 215 16% 47%; /* #64748b */
  --border: 214 20% 90%;          /* #e2e8f0 */
}
```

#### 暗黑模式

```css
.dark {
  --background: 222 47% 6%;       /* #0a0f1a */
  --foreground: 210 40% 96%;      /* #f1f5f9 */
  --primary: 160 84% 45%;         /* #14b88e */
  --accent: 24 95% 55%;           /* #fb8c3a */
  --border: 217 33% 17%;          /* #27364b */
}
```

### 字体系统

| 字体类型 | 字体名称 | 使用场景 |
|----------|----------|----------|
| **Sans** | Geist + Noto Sans SC | 正文、UI 元素、导航 |
| **Serif** | Instrument Serif | 文章标题、展示文字 |
| **Mono** | JetBrains Mono | 代码、技术标签、数字 |

### 文章排版特性

- **首字下沉**：文章首段首字母大写突出显示
- **H2 装饰**：左侧绿色边框标识
- **代码高亮**：github-dark-dimmed 主题
- **舒适行高**：1.85 倍行高

---

## 🎯 核心组件

### Header 导航栏

```astro
<!-- 特性 -->
- 固定定位，滚动时背景增强
- 居中导航栏设计（药丸形状）
- 毛玻璃效果（backdrop-blur）
- 响应式移动端适配
- 主题切换（React Island）
```

### 文章卡片

```astro
<!-- 特性 -->
- 悬浮动画（上移 + 边框变色）
- 阴影效果（hover:shadow-xl）
- 精选标识（featured 徽章）
- 分类图标 + 标签展示
```

### 主题切换

```tsx
// React Island 组件
// 特性：
// - localStorage 持久化
// - 系统主题检测
// - 无闪烁切换（SSR script）
```

---

## 🔌 管理API服务

### 架构概述

```
┌─────────────────────────────────────────────────────┐
│              API 服务架构 (Express)                 │
├─────────────────────────────────────────────────────┤
│  Port: 3001                                         │
│  ├── /api/posts         # 文章CRUD                 │
│  ├── /api/images        # 图片上传/处理            │
│  ├── /api/build         # 构建部署                 │
│  ├── /api/categories    # 分类列表（公开）         │
│  ├── /api/health        # 健康检查（公开）         │
│  └── /admin             # 管理后台                 │
└─────────────────────────────────────────────────────┘
```

### API 路由

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/posts` | GET | 获取文章列表（支持筛选） |
| `/api/posts/:slug` | GET | 获取单篇文章 |
| `/api/posts` | POST | 创建文章 |
| `/api/posts/:slug` | PUT | 更新文章 |
| `/api/posts/:slug` | DELETE | 删除文章 |
| `/api/images/upload` | POST | 上传图片（Sharp处理） |
| `/api/build` | POST | 触发构建部署 |

### 认证机制

```javascript
// Bearer Token 认证
Authorization: Bearer <API_TOKEN>

// 环境变量
BLOG_API_TOKEN=your-secret-token
BLOG_API_PORT=3001
```

---

## 🚀 部署流程

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建
npm run build

# 预览构建结果
npm run preview
```

### 脚本命令

```bash
# 前端开发
npm run dev              # 启动开发服务器
npm run build            # 构建生产版本
npm run preview          # 预览构建结果

# API服务
npm run api:dev          # API开发模式（自动重启）
npm run api:start        # API生产模式

# 部署
npm run deploy           # 快速部署
./deploy.sh              # 完整部署（图片+构建+部署+CDN清除）
```

### 部署脚本 (deploy.sh)

```bash
#!/bin/bash
# 博客自动化部署脚本
# 包含：图片下载 → 构建 → 部署 → CDN缓存清除

set -e

# 1. 检查并下载图片
# 2. 构建项目 (npm run build)
# 3. rsync 同步到服务器
# 4. 清除 Cloudflare CDN 缓存
```

### Nginx 配置要点

```nginx
server {
    listen 443 ssl http2;
    server_name blog.leodennis.top;
    
    root /var/www/blog;
    
    # 静态资源缓存（Astro生成的带hash）
    location /_astro/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # HTML不缓存（支持更新）
    location ~* \.html$ {
        expires -1;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
    
    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript;
}
```

---

## 📊 性能指标

### Lighthouse 评分

| 指标 | 分数 |
|------|------|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

### 核心 Web 指标

| 指标 | 目标值 |
|------|--------|
| LCP (最大内容绘制) | < 1.0s |
| FID (首次输入延迟) | < 10ms |
| CLS (累计布局偏移) | < 0.01 |

---

## 📚 已实现功能

### 核心功能

| 功能 | 状态 | 说明 |
|------|------|------|
| 分类系统 | ✅ | 6个分类（tech, ai, life, tools, tutorial, thoughts） |
| 标签系统 | ✅ | 文章标签支持 |
| 精选文章 | ✅ | featured 标记 |
| 草稿模式 | ✅ | draft 字段控制发布状态 |
| 主题切换 | ✅ | 深色/浅色模式（React Island） |
| View Transitions | ✅ | 原生页面过渡动画 |
| SEO优化 | ✅ | Open Graph、Twitter Cards、JSON-LD |
| RSS订阅 | ✅ | 自动生成 RSS Feed |
| 站点地图 | ✅ | 自动生成 Sitemap |

### 管理功能

| 功能 | 状态 | 说明 |
|------|------|------|
| API服务 | ✅ | Express API 提供文章CRUD |
| 管理后台 | ✅ | 单页应用管理界面 |
| 图片上传 | ✅ | Sharp 处理压缩 |
| 自动部署 | ✅ | 一键构建和部署 |
| CDN集成 | ✅ | Cloudflare 缓存清除 |

### UI组件

| 组件 | 状态 | 说明 |
|------|------|------|
| Header | ✅ | 固定导航栏，滚动效果 |
| Footer | ✅ | 页脚，社交链接 |
| PostCard | ✅ | 文章卡片组件 |
| PostNavigation | ✅ | 上一篇/下一篇导航 |
| RelatedPosts | ✅ | 相关文章推荐 |
| ShareButtons | ✅ | 社交分享按钮 |
| ThemeToggle | ✅ | 主题切换（React Island） |

---

## 🚧 待扩展功能

| 功能 | 优先级 | 说明 |
|------|--------|------|
| 评论系统 | 中 | Giscus (基于GitHub Discussions) |
| 搜索功能 | 中 | Pagefind (静态搜索，零JS) |
| 阅读进度 | 低 | React Island组件 |
| 代码复制 | 低 | 自定义按钮 |
| 图片优化 | 低 | @astrojs/image |
| 国际化 | 低 | @astrojs/i18n |

---

## 📋 环境变量配置

### 博客配置 (`.env`)

```bash
# 站点配置
SITE_URL=https://blog.leodennis.top

# Cloudflare CDN（可选）
CLOUDFLARE_API_TOKEN=your-api-token
CLOUDFLARE_ZONE_ID=your-zone-id
```

### API配置

```bash
# API服务
BLOG_API_PORT=3001
BLOG_API_TOKEN=your-secret-token

# 服务器配置
SERVER_HOST=149.28.118.59
SERVER_USER=linuxuser
SERVER_PATH=/var/www/blog
```

---

## 📖 相关文档

| 文档 | 说明 |
|------|------|
| [UI-DESIGN-SYSTEM.md](./UI-DESIGN-SYSTEM.md) | UI设计规范（颜色、字体、组件、动画） |
| [docs/api-reference.md](./docs/api-reference.md) | API参考文档 |
| [docs/blog-api-guide.md](./docs/blog-api-guide.md) | 博客API使用指南 |

---

## 🏆 总结

### 技术亮点

| 特性 | 描述 |
|------|------|
| 🚀 极致性能 | Islands架构，0KB JS起步 |
| 🎨 设计系统 | 完整的颜色、字体、组件规范 |
| 📝 MDX支持 | Markdown + React组件 |
| 🌐 CDN友好 | 纯静态，完美适配CDN |
| 🔒 类型安全 | TypeScript + Zod Schema |
| ✨ 现代体验 | View Transitions原生动画 |
| 🛠️ 可扩展 | 支持React/Vue/Svelte Islands |
| 🔌 管理API | 完整的文章管理API服务 |

### 实际性能

- ✅ Lighthouse Performance: 100
- ✅ Lighthouse Accessibility: 100
- ✅ Lighthouse Best Practices: 100
- ✅ Lighthouse SEO: 100

---

*最后更新：2025-12-29*
