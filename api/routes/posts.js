/**
 * 文章路由
 * 提供文章 CRUD API
 */

import { Router } from 'express';
import postService from '../services/postService.js';

const router = Router();

// 注意: /categories 路由在 server.js 中配置为无需认证

/**
 * GET /api/posts
 * 获取文章列表
 */
router.get('/', async (req, res, next) => {
  try {
    const { draft, tag, featured, category, limit, offset } = req.query;
    
    const options = {
      draft: draft === 'true' ? true : draft === 'false' ? false : undefined,
      featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
      tag,
      category,
      limit: limit ? parseInt(limit) : 20,
      offset: offset ? parseInt(offset) : 0
    };
    
    const result = await postService.listPosts(options);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/posts/:slug
 * 获取单篇文章
 */
router.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const post = await postService.getPost(slug);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `文章 "${slug}" 不存在`
      });
    }
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/posts
 * 创建新文章
 * 
 * Query params:
 *   - autoBuild: 是否自动构建 (默认 true)
 *   - autoDeploy: 是否自动部署 (默认 true)
 *   - purgeCache: 是否清除 CDN 缓存 (默认 true)
 */
router.post('/', async (req, res, next) => {
  try {
    const postData = req.body;
    const { autoBuild, autoDeploy, purgeCache } = req.query;
    
    const options = {
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false',
      purgeCache: purgeCache !== 'false'
    };
    
    const result = await postService.createPost(postData, options);
    
    const message = result.deploy 
      ? '文章创建成功，已自动构建并部署' 
      : result.build 
        ? '文章创建成功，已自动构建（需手动部署）'
        : '文章创建成功';
    
    res.status(201).json({
      success: true,
      data: result,
      message
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/posts/:slug
 * 更新文章
 * 
 * Query params:
 *   - autoBuild: 是否自动构建 (默认 true)
 *   - autoDeploy: 是否自动部署 (默认 true)
 *   - purgeCache: 是否清除 CDN 缓存 (默认 true)
 */
router.put('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { autoBuild, autoDeploy, purgeCache } = req.query;
    const updateData = req.body;
    
    const options = {
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false',
      purgeCache: purgeCache !== 'false'
    };
    
    const result = await postService.updatePost(slug, updateData, options);
    
    const message = result.deploy 
      ? '文章更新成功，已自动构建并部署' 
      : result.build 
        ? '文章更新成功，已自动构建（需手动部署）'
        : '文章更新成功';
    
    res.json({
      success: true,
      data: result,
      message
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/posts/:slug
 * 删除文章
 * 
 * Query params:
 *   - deleteImages: 是否同时删除关联图片 (默认 false)
 *   - autoBuild: 是否自动构建 (默认 true)
 *   - autoDeploy: 是否自动部署 (默认 true)
 */
router.delete('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { deleteImages, autoBuild, autoDeploy } = req.query;
    
    const result = await postService.deletePost(slug, {
      deleteImages: deleteImages === 'true',
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false'
    });
    
    const message = result.deploy 
      ? '文章删除成功，已自动构建并部署' 
      : '文章删除成功';
    
    res.json({
      success: true,
      data: result,
      message
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/posts/:slug/unpublish
 * 取消发布（设为草稿）
 */
router.patch('/:slug/unpublish', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { autoBuild, autoDeploy } = req.query;
    
    const result = await postService.unpublishPost(slug, {
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false'
    });
    
    res.json({
      success: true,
      data: result,
      message: '文章已取消发布（设为草稿）'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/posts/:slug/publish
 * 重新发布（取消草稿状态）
 */
router.patch('/:slug/publish', async (req, res, next) => {
  try {
    const { slug } = req.params;
    const { autoBuild, autoDeploy } = req.query;
    
    const result = await postService.publishPost(slug, {
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false'
    });
    
    res.json({
      success: true,
      data: result,
      message: '文章已重新发布'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/posts/upload
 * 上传文件发布文章（支持 MD、MDX、HTML）
 * 
 * Body (multipart/form-data):
 *   - file: 文件 (.md, .mdx, .html)
 *   - title: 可选，覆盖文件中的标题
 *   - description: 可选，覆盖文件中的描述
 *   - tags: 可选，JSON 数组字符串
 *   - draft: 可选，是否为草稿
 */
router.post('/upload', async (req, res, next) => {
  try {
    const { autoBuild, autoDeploy, purgeCache } = req.query;
    
    // 检查是否有文件上传（需要 multer 中间件）
    if (!req.file && !req.body.content) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: '请上传文件或提供 content 字段'
      });
    }

    let fileData;
    if (req.file) {
      // 从上传的文件读取
      const filename = req.file.originalname;
      const content = req.file.buffer.toString('utf-8');
      const ext = filename.split('.').pop().toLowerCase();
      const format = ext === 'html' || ext === 'htm' ? 'html' : 'md';
      
      fileData = { filename, content, format };
    } else {
      // 从 body 中读取
      fileData = {
        filename: req.body.filename || 'untitled.md',
        content: req.body.content,
        format: req.body.format || 'md'
      };
    }

    // 解析额外的元数据
    const metadata = {};
    if (req.body.title) metadata.title = req.body.title;
    if (req.body.description) metadata.description = req.body.description;
    if (req.body.slug) metadata.slug = req.body.slug;
    if (req.body.tags) {
      try {
        metadata.tags = typeof req.body.tags === 'string' 
          ? JSON.parse(req.body.tags) 
          : req.body.tags;
      } catch (e) {
        metadata.tags = req.body.tags.split(',').map(t => t.trim());
      }
    }
    if (req.body.draft !== undefined) {
      metadata.draft = req.body.draft === 'true' || req.body.draft === true;
    }
    if (req.body.featured !== undefined) {
      metadata.featured = req.body.featured === 'true' || req.body.featured === true;
    }

    const options = {
      autoBuild: autoBuild !== 'false',
      autoDeploy: autoDeploy !== 'false',
      purgeCache: purgeCache !== 'false'
    };

    const result = await postService.createPostFromFile(fileData, metadata, options);
    
    const message = result.deploy 
      ? '文章上传成功，已自动构建并部署' 
      : result.build 
        ? '文章上传成功，已自动构建（需手动部署）'
        : '文章上传成功';
    
    res.status(201).json({
      success: true,
      data: result,
      message
    });
  } catch (error) {
    next(error);
  }
});

export default router;

