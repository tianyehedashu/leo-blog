/**
 * 博客 API 服务
 * 提供文章 CRUD、图片上传、SEO 优化、自动构建部署功能
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import postsRouter from './routes/posts.js';
import imagesRouter from './routes/images.js';
import buildRouter from './routes/build.js';
import { authMiddleware } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';

// 加载环境变量
dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const app = express();
const PORT = process.env.BLOG_API_PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(requestLogger);

// 健康检查（无需认证）
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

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
║                    博客 API 服务                            ║
╠════════════════════════════════════════════════════════════╣
║  状态: 运行中                                               ║
║  端口: ${PORT}                                               ║
║  地址: http://localhost:${PORT}                              ║
║  健康检查: http://localhost:${PORT}/api/health               ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;

