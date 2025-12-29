# 博客 API 参考文档

> **版本**: 2.1.0  
> **更新日期**: 2024-12-27  
> **API 地址**: `https://blog.leodennis.top/api`  
> **管理后台**: `https://blog.leodennis.top/admin`

## 🔑 认证

大部分 API 请求需要在 Header 中携带 API Key：

```http
Authorization: Bearer YOUR_API_KEY
```

---

## 📚 接口列表

| 接口 | 方法 | 认证 | 说明 |
|------|------|------|------|
| `/api/health` | GET | ❌ | 健康检查 |
| `/api/categories` | GET | ❌ | 获取所有分类 |
| `/api/posts` | GET | ✅ | 获取文章列表 |
| `/api/posts/:slug` | GET | ✅ | 获取单篇文章 |
| `/api/posts` | POST | ✅ | 创建文章（JSON） |
| `/api/posts/upload` | POST | ✅ | 上传文件发布（MD/HTML） |
| `/api/posts/:slug` | PUT | ✅ | 更新文章 |
| `/api/posts/:slug` | DELETE | ✅ | 删除文章 |
| `/api/posts/:slug/publish` | PATCH | ✅ | 发布文章 |
| `/api/posts/:slug/unpublish` | PATCH | ✅ | 取消发布 |
| `/api/images/upload` | POST | ✅ | 上传图片 |
| `/api/build` | POST | ✅ | 手动触发构建部署 |

---

## 📁 分类系统

### 获取所有分类

**GET** `/api/categories`（无需认证）

```bash
curl https://blog.leodennis.top/api/categories
```

### 响应

```json
{
  "success": true,
  "data": [
    { "slug": "tech", "name": "技术", "description": "编程、开发、技术教程", "icon": "💻" },
    { "slug": "ai", "name": "AI", "description": "人工智能、机器学习、大模型", "icon": "🤖" },
    { "slug": "life", "name": "生活", "description": "生活随笔、感悟", "icon": "🌿" },
    { "slug": "tools", "name": "工具", "description": "效率工具、软件推荐", "icon": "🛠️" },
    { "slug": "tutorial", "name": "教程", "description": "详细教程、指南", "icon": "📚" },
    { "slug": "thoughts", "name": "思考", "description": "观点、思考、评论", "icon": "💭" }
  ]
}
```

### 可用分类

| Slug | 名称 | 图标 | 说明 |
|------|------|------|------|
| `tech` | 技术 | 💻 | 编程、开发、技术教程 |
| `ai` | AI | 🤖 | 人工智能、机器学习、大模型 |
| `life` | 生活 | 🌿 | 生活随笔、感悟 |
| `tools` | 工具 | 🛠️ | 效率工具、软件推荐 |
| `tutorial` | 教程 | 📚 | 详细教程、指南 |
| `thoughts` | 思考 | 💭 | 观点、思考、评论 |

---

## 1. 获取文章列表

**GET** `/api/posts`

### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| draft | boolean | 筛选草稿/已发布 |
| tag | string | 按标签筛选 |
| featured | boolean | 筛选精选文章 |
| limit | number | 返回数量，默认 20 |
| offset | number | 分页偏移 |

### 示例

```bash
# 获取所有文章
curl -X GET "https://blog.leodennis.top/api/posts" \
  -H "Authorization: Bearer YOUR_API_KEY"

# 获取已发布文章
curl -X GET "https://blog.leodennis.top/api/posts?draft=false" \
  -H "Authorization: Bearer YOUR_API_KEY"

# 按标签筛选
curl -X GET "https://blog.leodennis.top/api/posts?tag=AI" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### 响应

```json
{
  "success": true,
  "data": {
    "posts": [
      {
        "slug": "my-article",
        "title": "文章标题",
        "description": "文章描述",
        "pubDate": "2024-12-27",
        "tags": ["AI", "教程"],
        "featured": true,
        "draft": false
      }
    ],
    "total": 10,
    "hasMore": false
  }
}
```

---

## 2. 获取单篇文章

**GET** `/api/posts/:slug`

### 示例

```bash
curl -X GET "https://blog.leodennis.top/api/posts/my-article" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

### 响应

```json
{
  "success": true,
  "data": {
    "slug": "my-article",
    "frontmatter": {
      "title": "文章标题",
      "description": "文章描述",
      "pubDate": "2024-12-27",
      "tags": ["AI", "教程"],
      "featured": true,
      "draft": false
    },
    "content": "## 正文内容\n\n这里是 Markdown 内容...",
    "images": ["/images/posts/my-article/cover.png"]
  }
}
```

---

## 3. 创建文章（JSON 方式）

**POST** `/api/posts`

### 查询参数（控制自动化）

| 参数 | 默认值 | 说明 |
|------|--------|------|
| autoBuild | true | 自动构建 |
| autoDeploy | true | 自动部署 |
| purgeCache | true | 清除 CDN 缓存 |

### 请求体

```json
{
  "title": "文章标题",
  "description": "文章描述（SEO用）",
  "content": "## 正文\n\nMarkdown 内容...",
  "category": "tech",
  "tags": ["标签1", "标签2"],
  "slug": "custom-slug",
  "featured": false,
  "draft": false,
  "heroImage": "/images/posts/my-article/cover.png"
}
```

### 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | ✅ | 文章标题 |
| description | string | ✅ | 文章描述 |
| content | string | ✅ | Markdown 内容 |
| category | string | ❌ | 分类（tech/ai/life/tools/tutorial/thoughts），默认 tech |
| tags | string[] | ❌ | 标签数组 |
| slug | string | ❌ | URL 路径，自动生成 |
| featured | boolean | ❌ | 是否精选 |
| draft | boolean | ❌ | 是否草稿（草稿不会自动构建） |
| heroImage | string | ❌ | 封面图路径 |

### 示例

```bash
curl -X POST "https://blog.leodennis.top/api/posts" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "我的新文章",
    "description": "这是文章描述",
    "content": "## 标题\n\n正文内容...",
    "tags": ["技术", "教程"]
  }'
```

### 响应

```json
{
  "success": true,
  "data": {
    "slug": "wo-de-xin-wen-zhang",
    "filePath": "src/content/posts/wo-de-xin-wen-zhang.mdx",
    "url": "https://blog.leodennis.top/posts/wo-de-xin-wen-zhang",
    "build": { "success": true, "timestamp": "..." },
    "deploy": { "success": true, "timestamp": "..." }
  },
  "message": "文章创建成功，已自动构建并部署"
}
```

---

## 4. 上传文件发布

**POST** `/api/posts/upload`

支持 `.md`、`.mdx`、`.html` 文件格式。

### 方式一：上传文件（multipart/form-data）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | ✅ | 文件 (.md/.mdx/.html) |
| title | string | ❌ | 覆盖文件中的标题 |
| description | string | ❌ | 覆盖文件中的描述 |
| tags | string | ❌ | JSON 数组或逗号分隔 |
| draft | boolean | ❌ | 是否为草稿 |

```bash
# 上传 Markdown 文件
curl -X POST "https://blog.leodennis.top/api/posts/upload" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "file=@article.md" \
  -F "tags=[\"技术\",\"教程\"]"

# 上传 HTML 文件
curl -X POST "https://blog.leodennis.top/api/posts/upload" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "file=@article.html" \
  -F "title=自定义标题"
```

### 方式二：直接传入内容（JSON）

```bash
curl -X POST "https://blog.leodennis.top/api/posts/upload" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "---\ntitle: 我的文章\ndescription: 描述\n---\n\n## 正文",
    "format": "md"
  }'
```

### Markdown 文件格式

```markdown
---
title: 文章标题
description: 文章描述
tags:
  - 标签1
  - 标签2
featured: true
---

## 正文内容

这里是 Markdown 内容...
```

---

## 5. 更新文章

**PUT** `/api/posts/:slug`

只需传入要更新的字段。

```bash
curl -X PUT "https://blog.leodennis.top/api/posts/my-article" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "更新后的标题",
    "tags": ["新标签"]
  }'
```

---

## 6. 删除文章

**DELETE** `/api/posts/:slug`

### 查询参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| deleteImages | false | 是否删除关联图片 |
| autoBuild | true | 是否自动重建 |
| autoDeploy | true | 是否自动部署 |

```bash
# 删除文章和图片
curl -X DELETE "https://blog.leodennis.top/api/posts/my-article?deleteImages=true" \
  -H "Authorization: Bearer YOUR_API_KEY"

# 只删除文章，不重建
curl -X DELETE "https://blog.leodennis.top/api/posts/my-article?autoBuild=false" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## 7. 发布文章

**PATCH** `/api/posts/:slug/publish`

将草稿文章发布。

```bash
curl -X PATCH "https://blog.leodennis.top/api/posts/my-draft/publish" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## 8. 取消发布

**PATCH** `/api/posts/:slug/unpublish`

将已发布文章设为草稿。

```bash
curl -X PATCH "https://blog.leodennis.top/api/posts/my-article/unpublish" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

## 9. 上传图片

**POST** `/api/images/upload`

```bash
curl -X POST "https://blog.leodennis.top/api/images/upload" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -F "image=@cover.png" \
  -F "postSlug=my-article" \
  -F "filename=cover"
```

### 响应

```json
{
  "success": true,
  "data": {
    "filename": "cover.png",
    "path": "/images/posts/my-article/cover.png",
    "size": 245678,
    "dimensions": { "width": 1200, "height": 630 }
  }
}
```

---

## 10. 手动构建部署

**POST** `/api/build`

```bash
curl -X POST "https://blog.leodennis.top/api/build" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"deploy": true, "purgeCache": true}'
```

---

## 📊 错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（API Key 无效） |
| 404 | 资源不存在 |
| 409 | 资源冲突（如 slug 重复） |
| 500 | 服务器内部错误 |

---

## 🖥️ 管理后台

访问 `https://blog.leodennis.top/admin` 可以使用可视化界面管理文章：

- 📋 查看所有文章
- ➕ 新建文章
- 📄 上传 MD/HTML 文件
- ✏️ 编辑文章
- 🗑️ 删除文章
- 📤 发布/取消发布

输入 API Key 后即可使用。

---

## 🔧 n8n 工作流集成

### Webhook 触发发布

```json
{
  "nodes": [
    {
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "publish-blog",
        "httpMethod": "POST"
      }
    },
    {
      "name": "发布文章",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://blog.leodennis.top/api/posts",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            { "name": "title", "value": "={{ $json.title }}" },
            { "name": "description", "value": "={{ $json.description }}" },
            { "name": "content", "value": "={{ $json.content }}" },
            { "name": "tags", "value": "={{ $json.tags }}" }
          ]
        }
      }
    }
  ]
}
```

---

## 📝 完整示例

### Python

```python
import requests

API_KEY = "your-api-key"
API_URL = "https://blog.leodennis.top/api"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

# 创建文章
response = requests.post(f"{API_URL}/posts", headers=headers, json={
    "title": "Python 自动发布测试",
    "description": "通过 Python 脚本自动发布的文章",
    "content": "## 自动化发布\n\n这篇文章通过 API 自动发布。",
    "tags": ["Python", "自动化"]
})

print(response.json())
```

### JavaScript/Node.js

```javascript
const API_KEY = "your-api-key";
const API_URL = "https://blog.leodennis.top/api";

async function publishPost() {
  const response = await fetch(`${API_URL}/posts`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title: "JavaScript 自动发布测试",
      description: "通过 Node.js 脚本自动发布的文章",
      content: "## 自动化发布\n\n这篇文章通过 API 自动发布。",
      tags: ["JavaScript", "自动化"]
    })
  });
  
  const result = await response.json();
  console.log(result);
}

publishPost();
```

### PowerShell

```powershell
$ApiKey = "your-api-key"
$ApiUrl = "https://blog.leodennis.top/api"

$body = @{
    title = "PowerShell 自动发布测试"
    description = "通过 PowerShell 脚本自动发布的文章"
    content = "## 自动化发布`n`n这篇文章通过 API 自动发布。"
    tags = @("PowerShell", "自动化")
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "$ApiUrl/posts" -Method POST `
    -Headers @{ "Authorization" = "Bearer $ApiKey" } `
    -ContentType "application/json" `
    -Body $body

$response | ConvertTo-Json -Depth 5
```

