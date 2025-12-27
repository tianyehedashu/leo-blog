/**
 * 图片路由
 * 提供图片上传和管理 API
 */

import { Router } from 'express';
import multer from 'multer';
import imageService from '../services/imageService.js';

const router = Router();

// 配置 multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10 // 最多 10 个文件
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/avif'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`不支持的文件类型: ${file.mimetype}`), false);
    }
  }
});

/**
 * POST /api/images/upload
 * 上传单张图片
 */
router.post('/upload', upload.single('image'), async (req, res, next) => {
  try {
    const { postSlug, filename, optimize } = req.body;
    
    const result = await imageService.uploadImage(req.file, {
      postSlug,
      filename,
      optimize: optimize !== 'false'
    });
    
    res.status(201).json({
      success: true,
      data: result,
      message: '图片上传成功'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/images/upload-batch
 * 批量上传图片
 */
router.post('/upload-batch', upload.array('images', 10), async (req, res, next) => {
  try {
    const { postSlug, optimize } = req.body;
    
    const result = await imageService.uploadImages(req.files, {
      postSlug,
      optimize: optimize !== 'false'
    });
    
    res.status(201).json({
      success: true,
      data: result,
      message: `成功上传 ${result.results.length} 张图片${result.errors.length > 0 ? `，${result.errors.length} 张失败` : ''}`
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/images/:postSlug
 * 获取文章的所有图片
 */
router.get('/:postSlug', async (req, res, next) => {
  try {
    const { postSlug } = req.params;
    const images = await imageService.getPostImages(postSlug);
    
    res.json({
      success: true,
      data: {
        postSlug,
        images,
        count: images.length
      }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/images/:postSlug/:filename
 * 删除图片
 */
router.delete('/:postSlug/:filename', async (req, res, next) => {
  try {
    const { postSlug, filename } = req.params;
    const result = await imageService.deleteImage(postSlug, filename);
    
    res.json({
      success: true,
      data: result,
      message: '图片删除成功'
    });
  } catch (error) {
    next(error);
  }
});

export default router;

