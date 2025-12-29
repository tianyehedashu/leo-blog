/**
 * 博客 API 服务
 * 提供文章 CRUD、图片上传、SEO 优化、自动构建部署功能
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import postsRouter from './routes/posts.js';
import imagesRouter from './routes/images.js';
import buildRouter from './routes/build.js';
import { authMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';

// 加载环境变量
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.BLOG_API_PORT || 3001;

// Multer 配置（文件上传）
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.md', '.mdx', '.html', '.htm'];
    const ext = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('只支持 .md, .mdx, .html 文件'));
    }
  }
});

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);

// 静态文件（管理后台）
app.use('/admin', express.static(join(__dirname, 'public')));

// 管理后台入口
app.get('/admin', (req, res) => {
  res.sendFile(join(__dirname, 'public', 'admin.html'));
});

// 健康检查（无需认证）
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    features: ['posts', 'images', 'build', 'upload', 'publish/unpublish', 'categories']
  });
});

// 分类列表（无需认证）
app.get('/api/categories', (req, res) => {
  const CATEGORIES = {
    tech: { name: '技术', slug: 'tech', description: '编程、开发、技术教程', icon: '💻' },
    ai: { name: 'AI', slug: 'ai', description: '人工智能、机器学习、大模型', icon: '🤖' },
    life: { name: '生活', slug: 'life', description: '生活随笔、感悟', icon: '🌿' },
    tools: { name: '工具', slug: 'tools', description: '效率工具、软件推荐', icon: '🛠️' },
    tutorial: { name: '教程', slug: 'tutorial', description: '详细教程、指南', icon: '📚' },
    thoughts: { name: '思考', slug: 'thoughts', description: '观点、思考、评论', icon: '💭' },
  };
  
  const categories = Object.entries(CATEGORIES).map(([slug, info]) => ({
    slug,
    ...info
  }));
  
  res.json({
    success: true,
    data: categories
  });
});

// 文件上传中间件（需要在路由之前）
app.use('/api/posts/upload', authMiddleware, upload.single('file'));

// API 路由（需要认证）
app.use('/api/posts', authMiddleware, postsRouter);
app.use('/api/images', authMiddleware, imagesRouter);
app.use('/api/build', authMiddleware, buildRouter);

// 错误处理
app.use(errorHandler);

// 404 处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `路由 ${req.method} ${req.path} 不存在`
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                    博客 API 服务 v2.0                       ║
╠════════════════════════════════════════════════════════════╣
║  状态: 运行中                                               ║
║  端口: ${PORT}                                               ║
║  API 地址: http://localhost:${PORT}/api                      ║
║  管理后台: http://localhost:${PORT}/admin                    ║
║  健康检查: http://localhost:${PORT}/api/health               ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;

