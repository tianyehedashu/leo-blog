# Leo's Blog UI 设计系统

> **EDITORIAL TERMINAL** - 瑞士设计精准度 + 终端美学 + 杂志编辑风格

本文档定义了博客的完整 UI 设计规范，包括设计理念、颜色系统、字体排版、间距规则、组件样式和动画效果。

---

## 目录

1. [设计理念](#设计理念)
2. [颜色系统](#颜色系统)
3. [字体系统](#字体系统)
4. [间距系统](#间距系统)
5. [组件规范](#组件规范)
6. [动画效果](#动画效果)
7. [响应式设计](#响应式设计)
8. [代码规范](#代码规范)

---

## 设计理念

### 核心原则

| 原则 | 描述 |
|------|------|
| **简约克制** | 避免过度装饰，让内容成为主角 |
| **专业优雅** | 杂志级排版质量，注重细节 |
| **功能优先** | 每个视觉元素都应有其存在的意义 |
| **一致性** | 全站统一的视觉语言和交互模式 |

### 设计灵感

- **瑞士设计** - 网格系统、精准对齐、留白运用
- **终端美学** - 等宽字体、清晰层次、技术感
- **杂志编辑** - 首字下沉、标题排版、阅读节奏

---

## 颜色系统

采用 HSL 颜色模式，通过 CSS 变量实现主题切换。

### 亮色模式

```css
:root {
  --background: 0 0% 100%;        /* #ffffff - 纯白背景 */
  --foreground: 222 47% 11%;      /* #0f172a - 深蓝黑文字 */
  --card: 0 0% 98%;               /* #fafafa - 卡片背景 */
  --card-foreground: 222 47% 11%;
  --primary: 160 84% 39%;         /* #10b981 - 翠绿色主色 */
  --primary-foreground: 0 0% 100%;
  --secondary: 210 20% 96%;       /* #f1f5f9 - 次要背景 */
  --muted: 210 20% 96%;           /* 静音/禁用色 */
  --muted-foreground: 215 16% 47%; /* #64748b - 辅助文字 */
  --accent: 24 95% 53%;           /* #f97316 - 橙色强调 */
  --border: 214 20% 90%;          /* #e2e8f0 - 边框色 */
  --ring: 160 84% 39%;            /* 焦点环颜色 */
  --radius: 0.625rem;             /* 10px 圆角基准 */
  
  /* 自定义强调色 */
  --glow: 160 84% 39%;            /* 发光效果 */
  --highlight: 45 100% 65%;       /* 高亮色 */
  --surface: 0 0% 99%;            /* 表面色 */
}
```

### 暗黑模式

```css
.dark {
  --background: 222 47% 6%;       /* #0a0f1a - 深蓝黑背景 */
  --foreground: 210 40% 96%;      /* #f1f5f9 - 浅色文字 */
  --card: 222 47% 8%;             /* #0f1629 - 卡片背景 */
  --card-foreground: 210 40% 96%;
  --primary: 160 84% 45%;         /* #14b88e - 翠绿色（稍亮）*/
  --primary-foreground: 222 47% 6%;
  --secondary: 217 33% 12%;       /* #1e293b - 次要背景 */
  --muted: 217 33% 12%;
  --muted-foreground: 215 20% 55%; /* #6b7c93 - 辅助文字 */
  --accent: 24 95% 55%;           /* #fb8c3a - 橙色强调 */
  --border: 217 33% 17%;          /* #27364b - 边框色 */
}
```

### 颜色使用指南

| 场景 | 颜色变量 | 说明 |
|------|----------|------|
| 页面背景 | `bg-background` | 主背景色 |
| 卡片/容器 | `bg-card` | 略有区分的背景 |
| 主要文字 | `text-foreground` | 标题、正文 |
| 辅助文字 | `text-muted-foreground` | 日期、标签、说明 |
| 主要按钮/链接 | `text-primary` / `bg-primary` | 强调、CTA |
| 强调高亮 | `text-accent` / `bg-accent` | 特别提醒 |
| 边框 | `border-border` | 分割线、边框 |

### 透明度规范

```css
/* 常用透明度 */
bg-primary/10    /* 极淡背景 */
bg-primary/20    /* 淡背景 */
bg-primary/30    /* 选中效果 */
border-border/50 /* 柔和边框 */
text-foreground/85 /* 正文文字 */
text-foreground/70 /* 次要文字 */
```

---

## 字体系统

### 字体栈

```javascript
fontFamily: {
  sans: ['Geist', 'Noto Sans SC', ...defaultTheme.fontFamily.sans],
  serif: ['Instrument Serif', 'Noto Serif SC', ...defaultTheme.fontFamily.serif],
  mono: ['JetBrains Mono', 'SF Mono', ...defaultTheme.fontFamily.mono],
}
```

### 字体用途

| 字体类型 | 字体名称 | 使用场景 |
|----------|----------|----------|
| **Sans** | Geist + Noto Sans SC | 正文、UI 元素、导航 |
| **Serif** | Instrument Serif | 文章标题、展示文字 |
| **Mono** | JetBrains Mono | 代码、技术标签、数字 |

### 排版规范

#### 展示文字 (Display)

```css
.text-display {
  font-family: 'Instrument Serif', Georgia, serif;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 0.95;
}
```

用于：Hero 标题、文章大标题

#### 等宽文字 (Mono)

```css
.text-mono {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.85em;
  letter-spacing: 0.02em;
}
```

用于：代码、标签、日期

#### 标签文字 (Label)

```css
.label {
  @apply text-mono uppercase tracking-[0.2em] text-xs font-medium text-muted-foreground;
}
```

用于：分类标签、章节标识

### 文章排版 (.prose-custom)

```css
.prose-custom {
  font-size: 1.0625rem;      /* 17px */
  line-height: 1.85;         /* 舒适行高 */
  max-width: 72ch;           /* 最佳阅读宽度 */
}
```

#### 标题层级

| 级别 | 尺寸 (移动/桌面) | 间距 | 样式 |
|------|------------------|------|------|
| H1 | 1.875rem / 2.25rem | mb-8, mt-0 | 加粗，紧凑字距 |
| H2 | 1.5rem / 1.875rem | mb-6, mt-16 | 加粗，左侧绿色边框 |
| H3 | 1.25rem / 1.5rem | mb-5, mt-12 | 半粗 |
| H4 | 1.125rem | mb-4, mt-10 | 半粗，文字透明度90% |

#### 特殊效果

**首字下沉 (Drop Cap)**

```css
.prose-custom > p:first-of-type::first-letter {
  @apply float-left text-5xl font-bold mr-3 mt-1 text-primary;
  line-height: 0.8;
}
```

**H2 装饰边框**

```css
.prose-custom h2 {
  @apply pl-4 border-l-4 border-primary;
}
```

---

## 间距系统

### 全局容器

```css
/* 最大宽度 */
max-w-[1400px]  /* 内容区 */
max-w-[1600px]  /* 全宽区（首页） */
max-w-3xl       /* 文章正文 */

/* 内边距 */
px-6 md:px-10 lg:px-16  /* 水平内边距 */
```

### 页面间距

| 页面区域 | 间距 |
|----------|------|
| Hero 区域 | `pt-12 pb-16 md:pt-16 md:pb-20` |
| 内容区块 | `py-20 md:py-28` |
| 页脚 | `py-10 md:py-14` |

### 组件间距

| 元素 | 间距 |
|------|------|
| 区块标题与内容 | `mb-12` |
| 卡片列表 | `gap-6 lg:gap-8` |
| 列表项 | `space-y-3` |
| 段落间距 | `mb-6` |

---

## 组件规范

### 按钮

```html
<!-- 主要按钮 -->
<button class="inline-flex items-center gap-2 px-4 py-2 
  bg-primary text-primary-foreground rounded-lg
  hover:bg-primary/90 transition-colors">
  Button
</button>

<!-- 次要按钮 -->
<button class="inline-flex items-center gap-2 px-4 py-2
  border border-border text-foreground rounded-lg
  hover:bg-muted transition-colors">
  Button
</button>

<!-- 幽灵按钮 -->
<button class="inline-flex items-center gap-2 px-4 py-2
  text-muted-foreground rounded-lg
  hover:text-foreground hover:bg-muted transition-colors">
  Button
</button>
```

### 卡片

```html
<div class="p-6 md:p-8 rounded-2xl 
  border border-border bg-card/40 backdrop-blur-sm
  transition-all duration-300 
  hover:border-primary/40 hover:bg-card/70 
  hover:shadow-xl hover:shadow-primary/5 
  hover:-translate-y-1">
  <!-- 内容 -->
</div>
```

### 标签/徽章

```html
<!-- 分类标签 -->
<span class="inline-flex items-center gap-1.5 px-3 py-1 
  rounded-full text-sm font-medium 
  bg-primary/10 text-primary">
  <span>💻</span> 技术
</span>

<!-- 普通标签 -->
<span class="px-2 py-0.5 rounded text-xs 
  bg-muted text-muted-foreground">
  tag
</span>
```

### 输入框

```html
<input class="w-full px-4 py-2 rounded-lg
  bg-background border border-border
  text-foreground placeholder:text-muted-foreground
  focus:outline-none focus:ring-2 focus:ring-primary/50
  transition-colors" />
```

### 代码块

```css
.prose-custom pre {
  @apply bg-[#1a1b26] rounded-xl p-5 overflow-x-auto my-8;
  @apply border border-border/20;
}

.prose-custom pre code {
  @apply bg-transparent p-0 text-sm leading-relaxed;
  font-family: 'JetBrains Mono', monospace;
}
```

### 引用块

```css
.prose-custom blockquote {
  @apply relative my-8 pl-5 py-3 text-base;
  @apply border-l-4 border-primary/50 bg-muted/30 rounded-r-lg;
}

.prose-custom blockquote p {
  @apply mb-0 text-foreground/80 italic;
}
```

### 表格

```css
.prose-custom table {
  @apply w-full my-8 text-sm border border-border rounded-lg overflow-hidden;
}

.prose-custom thead {
  @apply bg-muted/50;
}

.prose-custom th {
  @apply px-4 py-3 text-left font-semibold text-sm;
}

.prose-custom td {
  @apply border-t border-border px-4 py-3;
}

.prose-custom tr:hover td {
  @apply bg-muted/20;
}
```

---

## 动画效果

### 入场动画

```css
/* 淡入上移 - 主要入场动画 */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  opacity: 0;
}
```

### 延迟类

```css
.delay-100 { animation-delay: 100ms; }
.delay-200 { animation-delay: 200ms; }
.delay-300 { animation-delay: 300ms; }
.delay-400 { animation-delay: 400ms; }
.delay-500 { animation-delay: 500ms; }
/* ... */
```

### 使用示例

```html
<!-- 错开入场动画 -->
<div class="animate-fade-in">第一个</div>
<div class="animate-fade-in delay-100">第二个</div>
<div class="animate-fade-in delay-200">第三个</div>
```

### 交互动画

```css
/* 悬浮上移效果 */
hover:-translate-y-1 transition-all duration-300

/* 边框颜色渐变 */
hover:border-primary/40 transition-colors

/* 阴影效果 */
hover:shadow-xl hover:shadow-primary/5
```

### 特效动画

```css
/* 脉冲发光 */
@keyframes glow-pulse {
  0%, 100% { opacity: 0.4; filter: blur(40px); }
  50% { opacity: 0.7; filter: blur(60px); }
}

/* 浮动效果 */
@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(2deg); }
}
```

---

## 响应式设计

### 断点

```javascript
// Tailwind 默认断点
sm: '640px',   // 手机横屏
md: '768px',   // 平板
lg: '1024px',  // 桌面
xl: '1280px',  // 大屏
2xl: '1536px', // 超大屏
```

### 常用响应式模式

```html
<!-- 字体大小 -->
<h1 class="text-3xl md:text-4xl lg:text-5xl">标题</h1>

<!-- 内边距 -->
<div class="px-6 md:px-10 lg:px-16">内容</div>

<!-- 网格布局 -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <!-- 项目 -->
</div>

<!-- 显示/隐藏 -->
<div class="hidden md:block">仅桌面显示</div>
<div class="md:hidden">仅移动端显示</div>
```

---

## 代码规范

### 文件组织

```
src/
├── styles/
│   └── globals.css       # 全局样式、CSS 变量、组件类
├── layouts/
│   ├── Layout.astro      # 基础布局
│   └── Post.astro        # 文章布局
├── components/
│   ├── Header.astro      # 导航头
│   ├── Footer.astro      # 页脚
│   └── ...
└── pages/
    ├── index.astro       # 首页
    └── posts/
        └── index.astro   # 文章列表
```

### Tailwind 类名顺序

```html
<div class="
  /* 1. 定位 */
  relative absolute fixed
  
  /* 2. 显示 */
  block flex grid
  
  /* 3. 盒模型 */
  w-full h-auto p-4 m-2
  
  /* 4. 边框 */
  border border-border rounded-lg
  
  /* 5. 背景 */
  bg-card
  
  /* 6. 文字 */
  text-foreground text-sm font-medium
  
  /* 7. 效果 */
  shadow-md opacity-90
  
  /* 8. 过渡/动画 */
  transition-all duration-300
  
  /* 9. 响应式 */
  md:p-6 lg:p-8
">
```

### CSS 变量使用

```css
/* ✅ 正确 - 使用 HSL 格式 */
background: hsl(var(--primary));
background: hsl(var(--primary) / 0.5); /* 带透明度 */

/* ❌ 错误 - 直接使用变量 */
background: var(--primary);
```

### 组件类命名

```css
/* 功能性类 */
.prose-custom     /* 文章排版 */
.text-display     /* 展示字体 */
.text-mono        /* 等宽字体 */
.label            /* 标签样式 */

/* 效果类 */
.glass            /* 玻璃态 */
.glow             /* 发光效果 */
.noise            /* 噪点纹理 */
.gradient-text    /* 渐变文字 */

/* 动画类 */
.animate-fade-in
.animate-float
.animate-glow

/* 背景类 */
.bg-grid          /* 网格背景 */
.bg-dots          /* 点阵背景 */
```

---

## 视觉效果

### 玻璃态 (Glass Morphism)

```css
.glass {
  @apply bg-background/60 backdrop-blur-2xl;
  @apply border border-border/50;
}
```

### 发光效果 (Glow)

```css
.glow::before {
  content: "";
  @apply absolute -inset-px rounded-[inherit];
  background: linear-gradient(135deg, hsl(var(--primary) / 0.3), transparent 50%);
  z-index: -1;
}
```

### 噪点纹理 (Noise)

```css
.noise::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-radial-gradient(
    circle at 50% 50%,
    transparent 0,
    rgba(128, 128, 128, 0.03) 1px,
    transparent 2px
  );
  opacity: 0.5;
  pointer-events: none;
}
```

### 网格/点阵背景

```css
.bg-grid {
  background-image: 
    linear-gradient(hsl(var(--border) / 0.3) 1px, transparent 1px),
    linear-gradient(90deg, hsl(var(--border) / 0.3) 1px, transparent 1px);
  background-size: 60px 60px;
}

.bg-dots {
  background-image: radial-gradient(hsl(var(--border)) 1px, transparent 1px);
  background-size: 20px 20px;
}
```

---

## 滚动条样式

```css
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: hsl(var(--border));
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: hsl(var(--primary) / 0.5);
}
```

---

## 焦点样式

```css
:focus-visible {
  @apply outline-none ring-2 ring-primary/50 ring-offset-2 ring-offset-background;
}
```

---

## 参考资源

- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Astro 文档](https://docs.astro.build)
- [JetBrains Mono 字体](https://www.jetbrains.com/mono/)
- [Instrument Serif 字体](https://fonts.google.com/specimen/Instrument+Serif)
- [Geist 字体](https://vercel.com/font)

---

**最后更新**: 2025-12-29

**维护者**: Leo's Blog 开发团队

