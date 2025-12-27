/**
 * 图片服务
 * 处理图片上传、优化、管理
 */

import { writeFile, mkdir, readdir, unlink, stat } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname, extname, basename } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BLOG_ROOT = join(__dirname, '..', '..');
const IMAGES_DIR = join(BLOG_ROOT, 'public', 'images', 'posts');

// 支持的图片格式
const ALLOWED_FORMATS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * 上传并处理图片
 */
export async function uploadImage(file, options = {}) {
  const {
    postSlug,
    filename: customFilename,
    optimize = true,
    generateWebp = process.env.GENERATE_WEBP !== 'false',
    quality = parseInt(process.env.IMAGE_QUALITY) || 85,
    maxWidth = parseInt(process.env.IMAGE_MAX_WIDTH) || 1920
  } = options;

  // 验证
  if (!file) {
    throw createError(400, '未提供图片文件');
  }
  
  if (!postSlug) {
    throw createError(400, 'postSlug 是必填项');
  }

  const ext = extname(file.originalname).toLowerCase();
  if (!ALLOWED_FORMATS.includes(ext)) {
    throw createError(400, `不支持的图片格式: ${ext}。支持的格式: ${ALLOWED_FORMATS.join(', ')}`);
  }

  if (file.size > MAX_FILE_SIZE) {
    throw createError(413, `文件大小超过限制（最大 ${MAX_FILE_SIZE / 1024 / 1024}MB）`);
  }

  // 目标目录
  const targetDir = join(IMAGES_DIR, postSlug);
  if (!existsSync(targetDir)) {
    await mkdir(targetDir, { recursive: true });
  }

  // 文件名
  const baseFilename = customFilename 
    ? sanitizeFilename(customFilename)
    : sanitizeFilename(basename(file.originalname, ext));
  
  const finalFilename = `${baseFilename}${ext}`;
  const targetPath = join(targetDir, finalFilename);

  let processedBuffer = file.buffer;
  let dimensions = { width: 0, height: 0 };
  let optimized = false;

  // 图片处理
  if (optimize && ['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    try {
      const image = sharp(file.buffer);
      const metadata = await image.metadata();
      
      dimensions = {
        width: metadata.width,
        height: metadata.height
      };

      // 调整大小（如果超过最大宽度）
      let pipeline = image;
      if (metadata.width > maxWidth) {
        pipeline = pipeline.resize(maxWidth, null, {
          withoutEnlargement: true,
          fit: 'inside'
        });
      }

      // 根据格式优化
      if (ext === '.jpg' || ext === '.jpeg') {
        pipeline = pipeline.jpeg({ quality, mozjpeg: true });
      } else if (ext === '.png') {
        pipeline = pipeline.png({ quality, compressionLevel: 9 });
      } else if (ext === '.webp') {
        pipeline = pipeline.webp({ quality });
      }

      processedBuffer = await pipeline.toBuffer();
      optimized = true;

      // 更新尺寸
      const newMetadata = await sharp(processedBuffer).metadata();
      dimensions = {
        width: newMetadata.width,
        height: newMetadata.height
      };
    } catch (err) {
      console.error('图片优化失败，使用原始文件:', err.message);
      processedBuffer = file.buffer;
    }
  }

  // 保存文件
  await writeFile(targetPath, processedBuffer);

  // 生成 WebP 版本
  let webpPath = null;
  if (generateWebp && ['.jpg', '.jpeg', '.png'].includes(ext)) {
    try {
      const webpFilename = `${baseFilename}.webp`;
      const webpTargetPath = join(targetDir, webpFilename);
      
      await sharp(processedBuffer)
        .webp({ quality })
        .toFile(webpTargetPath);
      
      webpPath = `/images/posts/${postSlug}/${webpFilename}`;
    } catch (err) {
      console.error('WebP 生成失败:', err.message);
    }
  }

  // 生成 OG 图片（用于社交分享）
  let ogPath = null;
  if (baseFilename === 'banner' || baseFilename === 'hero' || baseFilename === 'og') {
    try {
      const ogFilename = `${baseFilename}-og.png`;
      const ogTargetPath = join(targetDir, ogFilename);
      
      await sharp(processedBuffer)
        .resize(1200, 630, { fit: 'cover' })
        .png({ quality: 90 })
        .toFile(ogTargetPath);
      
      ogPath = `/images/posts/${postSlug}/${ogFilename}`;
    } catch (err) {
      console.error('OG 图片生成失败:', err.message);
    }
  }

  const relativePath = `/images/posts/${postSlug}/${finalFilename}`;

  return {
    filename: finalFilename,
    path: relativePath,
    fullPath: `public/images/posts/${postSlug}/${finalFilename}`,
    size: processedBuffer.length,
    originalSize: file.size,
    dimensions,
    optimized,
    compressionRatio: optimized ? ((1 - processedBuffer.length / file.size) * 100).toFixed(1) + '%' : null,
    webpPath,
    ogPath
  };
}

/**
 * 批量上传图片
 */
export async function uploadImages(files, options = {}) {
  const results = [];
  const errors = [];

  for (const file of files) {
    try {
      const result = await uploadImage(file, options);
      results.push(result);
    } catch (err) {
      errors.push({
        filename: file.originalname,
        error: err.message
      });
    }
  }

  return { results, errors };
}

/**
 * 获取文章的所有图片
 */
export async function getPostImages(postSlug) {
  const targetDir = join(IMAGES_DIR, postSlug);
  
  if (!existsSync(targetDir)) {
    return [];
  }

  const files = await readdir(targetDir);
  const images = await Promise.all(
    files
      .filter(f => ALLOWED_FORMATS.includes(extname(f).toLowerCase()))
      .map(async (filename) => {
        const filePath = join(targetDir, filename);
        const stats = await stat(filePath);
        
        let dimensions = { width: 0, height: 0 };
        try {
          const metadata = await sharp(filePath).metadata();
          dimensions = { width: metadata.width, height: metadata.height };
        } catch (err) {
          // 忽略无法读取的图片
        }

        return {
          filename,
          path: `/images/posts/${postSlug}/${filename}`,
          size: stats.size,
          dimensions,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime
        };
      })
  );

  return images;
}

/**
 * 删除图片
 */
export async function deleteImage(postSlug, filename) {
  const filePath = join(IMAGES_DIR, postSlug, filename);
  
  if (!existsSync(filePath)) {
    throw createError(404, `图片 "${filename}" 不存在`);
  }

  await unlink(filePath);

  // 同时删除 WebP 版本（如果存在）
  const ext = extname(filename);
  const baseName = basename(filename, ext);
  const webpPath = join(IMAGES_DIR, postSlug, `${baseName}.webp`);
  if (existsSync(webpPath) && ext !== '.webp') {
    await unlink(webpPath);
  }

  // 删除 OG 版本（如果存在）
  const ogPath = join(IMAGES_DIR, postSlug, `${baseName}-og.png`);
  if (existsSync(ogPath)) {
    await unlink(ogPath);
  }

  return { deleted: true, filename };
}

/**
 * 清理文件名
 */
function sanitizeFilename(filename) {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 100);
}

/**
 * 创建错误对象
 */
function createError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export default {
  uploadImage,
  uploadImages,
  getPostImages,
  deleteImage
};

