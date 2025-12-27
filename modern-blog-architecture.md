# 现代博客架构方案 2024 - leodennis.top

## 🚀 技术栈选型

### 核心方案：Astro 4 + Tailwind CSS + shadcn/ui + MDX

```
┌─────────────────────────────────────────────────────────────────┐
│                    2024 最佳博客技术栈                           │
├─────────────────────────────────────────────────────────────────┤
│  Framework    │ Astro 4.0 (Islands Architecture)                │
│  Styling      │ Tailwind CSS 3.4 + shadcn/ui                    │
│  Content      │ MDX 3.0 (Markdown + JSX Components)             │
│  Animation    │ View Transitions API + Framer Motion            │
│  Deploy       │ Self-hosted Nginx + Cloudflare CDN              │
│  Type Safety  │ TypeScript 5.0 + Zod Schema                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 为什么选择 Astro 4？

### vs Hugo/Jekyll（传统静态生成器）
| 特性 | Astro 4 | Hugo |
|------|---------|------|
| 组件化 | ✅ React/Vue/Svelte | ❌ 模板语法 |
| 类型安全 | ✅ TypeScript原生 | ❌ 无 |
| 交互性 | ✅ Islands按需水化 | ❌ 纯静态 |
| 热更新 | ✅ HMR | ⚠️ 慢 |
| 生态 | ✅ npm生态 | ⚠️ 有限 |

### vs Next.js（全栈框架）
| 特性 | Astro 4 | Next.js 14 |
|------|---------|------------|
| Bundle大小 | ✅ 0KB JS默认 | ⚠️ ~80KB基础 |
| 内容优先 | ✅ 专为内容设计 | ⚠️ 通用框架 |
| 学习曲线 | ✅ 简单 | ⚠️ 复杂 |
| 自托管 | ✅ 简单 | ⚠️ 需要Node |

### Astro 4 核心优势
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
│                    https://leodennis.top                           │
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
│  │  • Brotli压缩                                                │  │
│  │  • 智能缓存策略                                              │  │
│  │  • SSL/TLS 1.3                                              │  │
│  └─────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬─────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────────┐
│                     静态资源层                                      │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  /var/www/blog/                                              │  │
│  │  ├── index.html          # 首页                             │  │
│  │  ├── posts/              # 文章页面                          │  │
│  │  ├── _astro/             # 优化后的CSS/JS/图片               │  │
│  │  ├── rss.xml             # RSS订阅                          │  │
│  │  └── sitemap.xml         # 站点地图                          │  │
│  └─────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

---

## 📁 项目结构

```
D:\myblog\
├── src/
│   ├── components/           # UI组件
│   │   ├── ui/              # shadcn/ui 组件
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── ...
│   │   ├── Header.astro     # 导航栏
│   │   ├── Footer.astro     # 页脚
│   │   ├── PostCard.astro   # 文章卡片
│   │   ├── TOC.astro        # 目录
│   │   └── ThemeToggle.tsx  # 主题切换（React Island）
│   │
│   ├── layouts/             # 布局模板
│   │   ├── Base.astro       # 基础布局（SEO、元数据）
│   │   ├── Post.astro       # 文章布局
│   │   └── Page.astro       # 页面布局
│   │
│   ├── pages/               # 路由页面
│   │   ├── index.astro      # 首页
│   │   ├── posts/
│   │   │   ├── index.astro  # 文章列表
│   │   │   └── [...slug].astro  # 动态文章页
│   │   ├── tags/
│   │   │   └── [tag].astro  # 标签页
│   │   ├── about.astro      # 关于页
│   │   └── rss.xml.ts       # RSS生成
│   │
│   ├── content/             # 内容目录（类型安全）
│   │   ├── config.ts        # 内容Schema定义
│   │   ├── posts/           # Markdown/MDX文章
│   │   │   ├── google-opal.mdx
│   │   │   └── ...
│   │   └── pages/           # 静态页面
│   │
│   ├── styles/              # 样式
│   │   ├── globals.css      # 全局样式 + Tailwind
│   │   └── prose.css        # 文章排版样式
│   │
│   └── lib/                 # 工具函数
│       ├── utils.ts         # 通用工具
│       └── config.ts        # 站点配置
│
├── public/                  # 静态资源
│   ├── favicon.svg
│   ├── og-image.png         # 社交分享图
│   └── fonts/               # 自定义字体
│
├── astro.config.mjs         # Astro配置
├── tailwind.config.mjs      # Tailwind配置
├── tsconfig.json            # TypeScript配置
├── package.json
└── deploy.sh                # 部署脚本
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
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import remarkGfm from 'remark-gfm';

export default defineConfig({
  site: 'https://leodennis.top',
  
  integrations: [
    mdx(),
    sitemap(),
    tailwind({ applyBaseStyles: false }),
    react(), // 用于交互组件（Islands）
  ],
  
  markdown: {
    syntaxHighlight: false, // 使用rehype-pretty-code
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: 'wrap' }],
      [rehypePrettyCode, {
        theme: 'github-dark-dimmed',
        onVisitLine(node) {
          if (node.children.length === 0) {
            node.children = [{ type: 'text', value: ' ' }];
          }
        },
      }],
    ],
  },
  
  output: 'static', // 纯静态输出
  
  build: {
    assets: '_astro',
    inlineStylesheets: 'auto',
  },
  
  vite: {
    build: {
      cssMinify: 'lightningcss',
    },
    css: {
      transformer: 'lightningcss',
    },
  },
});
```

### 2. Content Schema (src/content/config.ts)

```typescript
import { defineCollection, z } from 'astro:content';

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = { posts, pages };
```

### 3. tailwind.config.mjs

```javascript
import defaultTheme from 'tailwindcss/defaultTheme';
import typography from '@tailwindcss/typography';
import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', ...defaultTheme.fontFamily.sans],
        mono: ['Geist Mono', ...defaultTheme.fontFamily.mono],
      },
      
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
      },
      
      typography: ({ theme }) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.foreground'),
            '--tw-prose-headings': theme('colors.foreground'),
            '--tw-prose-links': theme('colors.primary.DEFAULT'),
            maxWidth: '72ch',
          },
        },
      }),
      
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  
  plugins: [typography, animate],
};
```

### 4. globals.css (src/styles/globals.css)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;
    --muted: 240 4.8% 95.9%;
    --muted-foreground: 240 3.8% 46.1%;
    --border: 240 5.9% 90%;
    --primary: 240 5.9% 10%;
    --primary-foreground: 0 0% 98%;
    --accent: 240 4.8% 95.9%;
    --accent-foreground: 240 5.9% 10%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;
    --muted: 240 3.7% 15.9%;
    --muted-foreground: 240 5% 64.9%;
    --border: 240 3.7% 15.9%;
    --primary: 0 0% 98%;
    --primary-foreground: 240 5.9% 10%;
    --accent: 240 3.7% 15.9%;
    --accent-foreground: 0 0% 98%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
  
  /* View Transitions */
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation-duration: 0.3s;
  }
}

/* 代码块样式 */
[data-rehype-pretty-code-figure] {
  @apply my-6 overflow-hidden rounded-lg border;
}

[data-rehype-pretty-code-figure] pre {
  @apply overflow-x-auto p-4;
}

[data-rehype-pretty-code-figure] code {
  @apply text-sm;
}

[data-line] {
  @apply border-l-2 border-transparent px-4;
}

[data-highlighted-line] {
  @apply border-l-primary bg-muted;
}
```

---

## 🎨 核心组件

### 1. Base Layout (src/layouts/Base.astro)

```astro
---
import { ViewTransitions } from 'astro:transitions';
import Header from '@/components/Header.astro';
import Footer from '@/components/Footer.astro';
import '@/styles/globals.css';

interface Props {
  title: string;
  description?: string;
  image?: string;
}

const { title, description = 'Leo Dennis 的技术博客', image = '/og-image.png' } = Astro.props;
const canonicalURL = new URL(Astro.url.pathname, Astro.site);
---

<!doctype html>
<html lang="zh-CN" class="scroll-smooth">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href={canonicalURL} />
    
    <!-- SEO -->
    <title>{title} | Leo Dennis</title>
    <meta name="description" content={description} />
    <meta name="author" content="Leo Dennis" />
    
    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content={canonicalURL} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:image" content={new URL(image, Astro.site)} />
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={new URL(image, Astro.site)} />
    
    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
    
    <!-- RSS -->
    <link rel="alternate" type="application/rss+xml" title="RSS" href="/rss.xml" />
    
    <!-- View Transitions -->
    <ViewTransitions />
    
    <!-- Theme Script -->
    <script is:inline>
      const theme = localStorage.getItem('theme') || 
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', theme === 'dark');
    </script>
  </head>
  
  <body class="min-h-screen flex flex-col antialiased">
    <Header />
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
  </body>
</html>
```

### 2. Post Card (src/components/PostCard.astro)

```astro
---
import { formatDate } from '@/lib/utils';

interface Props {
  title: string;
  description: string;
  pubDate: Date;
  slug: string;
  tags?: string[];
  featured?: boolean;
}

const { title, description, pubDate, slug, tags = [], featured } = Astro.props;
---

<article 
  class:list={[
    "group relative rounded-xl border bg-card p-6 transition-all duration-300",
    "hover:border-primary/50 hover:shadow-lg hover:-translate-y-1",
    featured && "border-primary/30 bg-gradient-to-br from-primary/5 to-transparent"
  ]}
>
  {featured && (
    <span class="absolute -top-2 right-4 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
      精选
    </span>
  )}
  
  <a href={`/posts/${slug}`} class="block">
    <time class="text-sm text-muted-foreground" datetime={pubDate.toISOString()}>
      {formatDate(pubDate)}
    </time>
    
    <h2 class="mt-2 text-xl font-semibold tracking-tight group-hover:text-primary transition-colors">
      {title}
    </h2>
    
    <p class="mt-2 text-muted-foreground line-clamp-2">
      {description}
    </p>
    
    {tags.length > 0 && (
      <div class="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span class="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {tag}
          </span>
        ))}
      </div>
    )}
  </a>
</article>
```

### 3. Theme Toggle (src/components/ThemeToggle.tsx) - React Island

```tsx
import { useState, useEffect } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setTheme(stored || systemTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <button
      onClick={toggleTheme}
      className="rounded-lg p-2 hover:bg-muted transition-colors"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      ) : (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )}
    </button>
  );
}
```

### 4. Header (src/components/Header.astro)

```astro
---
import ThemeToggle from './ThemeToggle';

const navLinks = [
  { href: '/', label: '首页' },
  { href: '/posts', label: '文章' },
  { href: '/tags', label: '标签' },
  { href: '/about', label: '关于' },
];

const currentPath = Astro.url.pathname;
---

<header class="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
  <nav class="container mx-auto flex h-16 items-center justify-between px-4">
    <a href="/" class="flex items-center gap-2 font-semibold text-lg">
      <span class="text-primary">Leo</span>Dennis
    </a>
    
    <div class="flex items-center gap-6">
      <ul class="hidden md:flex items-center gap-6">
        {navLinks.map(({ href, label }) => (
          <li>
            <a 
              href={href}
              class:list={[
                "text-sm font-medium transition-colors hover:text-primary",
                currentPath === href ? "text-primary" : "text-muted-foreground"
              ]}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
      
      <ThemeToggle client:load />
    </div>
  </nav>
</header>
```

---

## 📝 MDX 文章示例

### src/content/posts/google-opal.mdx

```mdx
---
title: "Google Opal：不止于自动化，重新定义AI工作流开发范式"
description: "不用学代码、不用拼节点，说句话就能做出专属AI工具——Google Opal的出现，直接颠覆了人们对工作流搭建的刻板认知。"
pubDate: 2024-12-27
tags: ["AI", "自动化", "Google"]
featured: true
---

import { Callout } from '@/components/mdx/Callout';
import { CodeComparison } from '@/components/mdx/CodeComparison';

<Callout type="info">
  本文深入分析 Google Opal 的核心特性，以及它与 n8n 的对比。
</Callout>

## 一、Vibe-Coding：用"说话"替代"编码"

Opal最让人惊艳的，是把"vibe-coding（氛围编程）"从概念变成了人人能用的日常...

<CodeComparison 
  left={{ title: "Opal 方式", code: "帮我做个工具，上传训练数据CSV后，生成中文分析报告" }}
  right={{ title: "n8n 方式", code: "// 需要手动配置10+个节点..." }}
/>

## 二、生成能力对比

| 功能 | Opal | n8n |
|------|------|-----|
| 文本生成 | ✅ Gemini 3 Pro | ⚠️ 需配置 OpenAI |
| 图片生成 | ✅ Imagen 4 | ⚠️ 需配置 MidJourney |
| 视频生成 | ✅ Veo 3.1 | ❌ 无原生支持 |

## 核心差异总结

> 一句话分清两者：n8n让你当"工匠"，Opal让你当"导演"。
```

---

## 🔧 Nginx 配置（优化版）

```nginx
server {
    listen 80;
    server_name leodennis.top www.leodennis.top;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name leodennis.top www.leodennis.top;
    
    # SSL
    ssl_certificate /etc/letsencrypt/live/leodennis.top/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/leodennis.top/privkey.pem;
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:50m;
    ssl_session_tickets off;
    
    # Modern TLS
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # HSTS
    add_header Strict-Transport-Security "max-age=63072000" always;
    
    root /var/www/blog;
    index index.html;
    
    # Brotli (需要安装nginx-module-brotli)
    brotli on;
    brotli_comp_level 6;
    brotli_types text/plain text/css text/xml application/json application/javascript application/rss+xml application/atom+xml image/svg+xml;
    
    # Gzip fallback
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript application/rss+xml application/atom+xml image/svg+xml;
    
    # 静态资源缓存（Astro生成的带hash）
    location /_astro/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # 图片缓存
    location ~* \.(jpg|jpeg|png|gif|ico|svg|webp|avif)$ {
        expires 1M;
        add_header Cache-Control "public";
        access_log off;
    }
    
    # HTML不缓存（支持更新）
    location ~* \.html$ {
        expires -1;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
    
    # 主location
    location / {
        try_files $uri $uri/ $uri.html =404;
    }
    
    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src 'self' fonts.gstatic.com; img-src 'self' data: https:;" always;
    
    # 错误页面
    error_page 404 /404.html;
}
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

### 部署脚本 (deploy.sh)

```bash
#!/bin/bash
set -e

echo "🔨 Building..."
npm run build

echo "📦 Deploying to server..."
rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  dist/ \
  linuxuser@149.28.118.59:/var/www/blog/

echo "✅ Deployed successfully!"
```

### GitHub Actions CI/CD (.github/workflows/deploy.yml)

```yaml
name: Deploy Blog

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - name: Install & Build
        run: |
          npm ci
          npm run build
      
      - name: Deploy
        uses: appleboy/scp-action@v0.1.7
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          source: "dist/*"
          target: "/var/www/blog"
          strip_components: 1
```

---

## 📊 性能指标

使用此架构，预期Lighthouse评分：

| 指标 | 分数 |
|------|------|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

**核心Web指标：**
- LCP (最大内容绘制): < 1.0s
- FID (首次输入延迟): < 10ms
- CLS (累计布局偏移): < 0.01

---

## 🎯 快速开始

```bash
# 1. 创建项目
npm create astro@latest myblog -- --template minimal

# 2. 进入项目
cd myblog

# 3. 安装依赖
npm install @astrojs/mdx @astrojs/sitemap @astrojs/tailwind @astrojs/react
npm install tailwindcss @tailwindcss/typography tailwindcss-animate
npm install rehype-slug rehype-autolink-headings rehype-pretty-code remark-gfm
npm install -D @types/react @types/react-dom

# 4. 启动开发
npm run dev
```

---

## 📚 扩展功能

1. **评论系统**：Giscus (基于GitHub Discussions)
2. **搜索**：Pagefind (静态搜索，零JS)
3. **阅读进度**：React Island组件
4. **代码复制**：自定义按钮
5. **图片优化**：@astrojs/image
6. **国际化**：@astrojs/i18n

---

## 🏆 总结

**这套架构的优势：**

| 特性 | 描述 |
|------|------|
| 🚀 极致性能 | Islands架构，0KB JS起步 |
| 🎨 UI一致性 | shadcn/ui + Tailwind设计系统 |
| 📝 双格式 | MDX支持Markdown+React组件 |
| 🌐 CDN友好 | 纯静态，完美适配CDN |
| 🔒 类型安全 | TypeScript + Zod Schema |
| ✨ 现代体验 | View Transitions原生动画 |
| 🛠️ 可扩展 | 支持React/Vue/Svelte Islands |

**预计实施时间**：4-6小时（含主题定制）
**维护成本**：极低

需要我帮你初始化这个项目吗？

