/**
 * 文章服务
 * 处理文章的创建、读取、更新、删除
 */

import { readFile, writeFile, readdir, unlink, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { slugify, generateUniqueSlug } from '../utils/slugify.js';
import seoService from './seoService.js';
import buildService from './buildService.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BLOG_ROOT = join(__dirname, '..', '..');
const POSTS_DIR = join(BLOG_ROOT, 'src', 'content', 'posts');
const IMAGES_DIR = join(BLOG_ROOT, 'public', 'images', 'posts');

// 分类定义
export const CATEGORIES = {
  tech: { name: '技术', slug: 'tech', description: '编程、开发、技术教程', icon: '💻' },
  ai: { name: 'AI', slug: 'ai', description: '人工智能、机器学习、大模型', icon: '🤖' },
  life: { name: '生活', slug: 'life', description: '生活随笔、感悟', icon: '🌿' },
  tools: { name: '工具', slug: 'tools', description: '效率工具、软件推荐', icon: '🛠️' },
  tutorial: { name: '教程', slug: 'tutorial', description: '详细教程、指南', icon: '📚' },
  thoughts: { name: '思考', slug: 'thoughts', description: '观点、思考、评论', icon: '💭' },
};

/**
 * 获取所有分类
 */
export function getCategories() {
  return Object.entries(CATEGORIES).map(([slug, info]) => ({
    slug,
    ...info
  }));
}

/**
 * 获取所有文章列表
 */
export async function listPosts(options = {}) {
  const { draft, tag, featured, category, limit = 20, offset = 0 } = options;
  
  try {
    const files = await readdir(POSTS_DIR);
    const mdxFiles = files.filter(f => f.endsWith('.mdx') || f.endsWith('.md'));
    
    let posts = await Promise.all(
      mdxFiles.map(async (filename) => {
        const filePath = join(POSTS_DIR, filename);
        const content = await readFile(filePath, 'utf-8');
        const { data: frontmatter } = matter(content);
        const slug = filename.replace(/\.(mdx|md)$/, '');
        
        return {
          slug,
          ...frontmatter,
          category: frontmatter.category || 'tech',
          pubDate: frontmatter.pubDate?.toISOString?.() || frontmatter.pubDate
        };
      })
    );
    
    // 过滤
    if (draft !== undefined) {
      posts = posts.filter(p => p.draft === draft);
    }
    if (tag) {
      posts = posts.filter(p => p.tags?.includes(tag));
    }
    if (featured !== undefined) {
      posts = posts.filter(p => p.featured === featured);
    }
    if (category) {
      posts = posts.filter(p => {
        const categories = Array.isArray(p.category) ? p.category : [p.category];
        return categories.includes(category);
      });
    }
    
    // 按日期排序（最新在前）
    posts.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    
    const total = posts.length;
    const paginatedPosts = posts.slice(offset, offset + limit);
    
    return {
      posts: paginatedPosts,
      total,
      hasMore: offset + limit < total
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      return { posts: [], total: 0, hasMore: false };
    }
    throw error;
  }
}

/**
 * 获取单篇文章
 */
export async function getPost(slug) {
  const extensions = ['.mdx', '.md'];
  
  for (const ext of extensions) {
    const filePath = join(POSTS_DIR, `${slug}${ext}`);
    
    if (existsSync(filePath)) {
      const fileContent = await readFile(filePath, 'utf-8');
      const { data: frontmatter, content } = matter(fileContent);
      
      // 获取关联图片
      const imagesDir = join(IMAGES_DIR, slug);
      let images = [];
      if (existsSync(imagesDir)) {
        const imageFiles = await readdir(imagesDir);
        images = imageFiles.map(f => `/images/posts/${slug}/${f}`);
      }
      
      return {
        slug,
        frontmatter: {
          ...frontmatter,
          pubDate: frontmatter.pubDate?.toISOString?.() || frontmatter.pubDate,
          updatedDate: frontmatter.updatedDate?.toISOString?.() || frontmatter.updatedDate
        },
        content,
        images
      };
    }
  }
  
  return null;
}

/**
 * 创建新文章
 * @param {Object} postData - 文章数据
 * @param {Object} options - 选项
 * @param {boolean} options.autoBuild - 自动构建 (默认 true)
 * @param {boolean} options.autoDeploy - 自动部署 (默认 true)
 * @param {boolean} options.purgeCache - 清除 CDN 缓存 (默认 true)
 */
export async function createPost(postData, options = {}) {
  const {
    title,
    description,
    content,
    tags = [],
    category = ['tech'],
    heroImage,
    featured = false,
    draft = false,
    slug: customSlug,
    pubDate,
    seo
  } = postData;
  
  // 验证分类
  const categories = Array.isArray(category) ? category : [category];
  const invalidCategories = categories.filter(cat => !CATEGORIES[cat]);
  if (invalidCategories.length > 0) {
    throw createError(400, `无效的分类 "${invalidCategories.join(', ')}"，可选: ${Object.keys(CATEGORIES).join(', ')}`);
  }

  const {
    autoBuild = true,
    autoDeploy = true,
    purgeCache = true
  } = options;
  
  // 验证必填字段
  if (!title) throw createError(400, '标题是必填项');
  if (!description) throw createError(400, '描述是必填项');
  if (!content) throw createError(400, '内容是必填项');
  
  // 生成或使用自定义 slug
  const existingPosts = await listPosts({ limit: 1000 });
  const existingSlugs = existingPosts.posts.map(p => p.slug);
  const slug = customSlug 
    ? slugify(customSlug) 
    : await generateUniqueSlug(title, existingSlugs);
  
  // 检查是否已存在
  if (existingSlugs.includes(slug)) {
    throw createError(409, `文章 slug "${slug}" 已存在`);
  }
  
  // 生成 SEO 元数据
  const seoMetadata = seoService.generateSEOMetadata({
    title,
    description,
    slug,
    heroImage,
    tags,
    pubDate: pubDate || new Date().toISOString(),
    seo
  });
  
  // 优化内容
  const optimizedContent = seoService.optimizeContent(content);
  
  // 构建 frontmatter
  const frontmatter = {
    title,
    description,
    pubDate: pubDate || new Date().toISOString().split('T')[0],
    tags,
    category,
    featured,
    draft
  };
  
  if (heroImage) {
    frontmatter.heroImage = heroImage;
  }
  
  // 生成 MDX 文件内容
  const mdxContent = matter.stringify(optimizedContent, frontmatter);
  
  // 确保目录存在
  if (!existsSync(POSTS_DIR)) {
    await mkdir(POSTS_DIR, { recursive: true });
  }
  
  // 写入文件
  const filePath = join(POSTS_DIR, `${slug}.mdx`);
  await writeFile(filePath, mdxContent, 'utf-8');
  
  const siteUrl = process.env.SITE_URL || 'https://blog.leodennis.top';
  
  const result = {
    slug,
    filePath: `src/content/posts/${slug}.mdx`,
    url: `${siteUrl}/posts/${slug}`,
    seo: seoMetadata,
    readingTime: seoService.estimateReadingTime(content),
    build: null,
    deploy: null,
    cache: null
  };

  // 自动构建和部署（非草稿时）
  if (!draft && autoBuild) {
    try {
      console.log('📦 自动构建中...');
      result.build = await buildService.build();
      
      if (autoDeploy) {
        console.log('🚀 自动部署中...');
        result.deploy = await buildService.deploy();
        
        if (purgeCache) {
          console.log('🧹 清除缓存中...');
          result.cache = await buildService.purgeCache([
            `${siteUrl}/posts/${slug}`,
            `${siteUrl}/posts/`,
            `${siteUrl}/`
          ]);
        }
      }
    } catch (buildError) {
      console.error('⚠️ 自动构建/部署失败:', buildError.message);
      result.buildError = buildError.message;
      // 文章已创建，只是构建失败，不抛出错误
    }
  }
  
  return result;
}

/**
 * 更新文章
 * @param {string} slug - 文章 slug
 * @param {Object} updateData - 更新数据
 * @param {Object} options - 选项
 * @param {boolean} options.autoBuild - 自动构建 (默认 true)
 * @param {boolean} options.autoDeploy - 自动部署 (默认 true)
 * @param {boolean} options.purgeCache - 清除 CDN 缓存 (默认 true)
 */
export async function updatePost(slug, updateData, options = {}) {
  const existing = await getPost(slug);
  
  if (!existing) {
    throw createError(404, `文章 "${slug}" 不存在`);
  }

  const {
    autoBuild = true,
    autoDeploy = true,
    purgeCache = true
  } = options;
  
  // 合并数据
  const {
    title = existing.frontmatter.title,
    description = existing.frontmatter.description,
    content = existing.content,
    tags = existing.frontmatter.tags,
    category = existing.frontmatter.category || ['tech'],
    heroImage = existing.frontmatter.heroImage,
    featured = existing.frontmatter.featured,
    draft = existing.frontmatter.draft,
    seo
  } = updateData;
  
  // 验证分类
  const categories = Array.isArray(category) ? category : [category];
  const invalidCategories = categories.filter(cat => !CATEGORIES[cat]);
  if (invalidCategories.length > 0) {
    throw createError(400, `无效的分类 "${invalidCategories.join(', ')}"，可选: ${Object.keys(CATEGORIES).join(', ')}`);
  }
  
  // 生成新的 SEO 元数据
  const seoMetadata = seoService.generateSEOMetadata({
    title,
    description,
    slug,
    heroImage,
    tags,
    pubDate: existing.frontmatter.pubDate,
    updatedDate: new Date().toISOString(),
    seo
  });
  
  // 优化内容
  const optimizedContent = seoService.optimizeContent(content);
  
  // 构建 frontmatter
  const frontmatter = {
    title,
    description,
    pubDate: existing.frontmatter.pubDate,
    updatedDate: new Date().toISOString().split('T')[0],
    tags,
    category,
    featured,
    draft
  };
  
  if (heroImage) {
    frontmatter.heroImage = heroImage;
  }
  
  // 生成 MDX 文件内容
  const mdxContent = matter.stringify(optimizedContent, frontmatter);
  
  // 写入文件
  const filePath = join(POSTS_DIR, `${slug}.mdx`);
  await writeFile(filePath, mdxContent, 'utf-8');
  
  const siteUrl = process.env.SITE_URL || 'https://blog.leodennis.top';
  
  const result = {
    slug,
    filePath: `src/content/posts/${slug}.mdx`,
    url: `${siteUrl}/posts/${slug}`,
    seo: seoMetadata,
    readingTime: seoService.estimateReadingTime(content),
    build: null,
    deploy: null,
    cache: null
  };

  // 自动构建和部署（非草稿时）
  if (!draft && autoBuild) {
    try {
      console.log('📦 自动构建中...');
      result.build = await buildService.build();
      
      if (autoDeploy) {
        console.log('🚀 自动部署中...');
        result.deploy = await buildService.deploy();
        
        if (purgeCache) {
          console.log('🧹 清除缓存中...');
          result.cache = await buildService.purgeCache([
            `${siteUrl}/posts/${slug}`,
            `${siteUrl}/posts/`,
            `${siteUrl}/`
          ]);
        }
      }
    } catch (buildError) {
      console.error('⚠️ 自动构建/部署失败:', buildError.message);
      result.buildError = buildError.message;
    }
  }
  
  return result;
}

/**
 * 删除文章
 * @param {string} slug - 文章 slug
 * @param {Object} options - 选项
 * @param {boolean} options.deleteImages - 是否删除关联图片
 * @param {boolean} options.autoBuild - 是否自动构建（删除后需要重新构建）
 * @param {boolean} options.autoDeploy - 是否自动部署
 */
export async function deletePost(slug, options = {}) {
  const { 
    deleteImages = false,
    autoBuild = true,
    autoDeploy = true
  } = options;
  
  const existing = await getPost(slug);
  
  if (!existing) {
    throw createError(404, `文章 "${slug}" 不存在`);
  }
  
  // 删除 MDX 文件
  const extensions = ['.mdx', '.md'];
  for (const ext of extensions) {
    const filePath = join(POSTS_DIR, `${slug}${ext}`);
    if (existsSync(filePath)) {
      await unlink(filePath);
      break;
    }
  }
  
  // 删除关联图片
  if (deleteImages) {
    const imagesDir = join(IMAGES_DIR, slug);
    if (existsSync(imagesDir)) {
      const { rm } = await import('fs/promises');
      await rm(imagesDir, { recursive: true, force: true });
    }
  }
  
  const result = {
    slug,
    deleted: true,
    imagesDeleted: deleteImages,
    build: null,
    deploy: null
  };

  // 自动构建和部署（删除后需要重新生成静态页面）
  if (autoBuild) {
    try {
      console.log('📦 删除后自动构建中...');
      result.build = await buildService.build();
      
      if (autoDeploy) {
        console.log('🚀 自动部署中...');
        result.deploy = await buildService.deploy();
      }
    } catch (buildError) {
      console.error('⚠️ 自动构建/部署失败:', buildError.message);
      result.buildError = buildError.message;
    }
  }
  
  return result;
}

/**
 * 取消发布文章（设为草稿）
 */
export async function unpublishPost(slug, options = {}) {
  const { autoBuild = true, autoDeploy = true } = options;
  
  return updatePost(slug, { draft: true }, { autoBuild, autoDeploy, purgeCache: true });
}

/**
 * 重新发布文章（取消草稿状态）
 */
export async function publishPost(slug, options = {}) {
  const { autoBuild = true, autoDeploy = true } = options;
  
  return updatePost(slug, { draft: false }, { autoBuild, autoDeploy, purgeCache: true });
}

/**
 * 从文件内容创建文章
 * 支持 Markdown (.md) 和 HTML (.html) 格式
 * @param {Object} fileData - 文件数据
 * @param {string} fileData.filename - 文件名
 * @param {string} fileData.content - 文件内容
 * @param {string} fileData.format - 文件格式 ('md', 'html', 'mdx')
 * @param {Object} metadata - 额外的元数据（覆盖文件中的 frontmatter）
 * @param {Object} options - 构建选项
 */
export async function createPostFromFile(fileData, metadata = {}, options = {}) {
  const { filename, content, format = 'md' } = fileData;
  
  if (!content) {
    throw createError(400, '文件内容不能为空');
  }

  let parsedContent, frontmatter = {};

  if (format === 'html') {
    // HTML 格式：提取 title，转换为 Markdown 风格
    const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
    const bodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    
    frontmatter.title = metadata.title || (titleMatch ? titleMatch[1] : filename.replace(/\.html?$/i, ''));
    parsedContent = bodyMatch ? bodyMatch[1].trim() : content;
    
    // 简单的 HTML 到 Markdown 转换
    parsedContent = htmlToMarkdown(parsedContent);
  } else {
    // Markdown/MDX 格式：解析 frontmatter
    const parsed = matter(content);
    frontmatter = parsed.data;
    parsedContent = parsed.content;
  }

  // 合并元数据（传入的 metadata 优先级更高）
  const finalData = {
    title: metadata.title || frontmatter.title || filename.replace(/\.(md|mdx|html?)$/i, ''),
    description: metadata.description || frontmatter.description || '',
    content: parsedContent,
    tags: metadata.tags || frontmatter.tags || [],
    heroImage: metadata.heroImage || frontmatter.heroImage,
    featured: metadata.featured ?? frontmatter.featured ?? false,
    draft: metadata.draft ?? frontmatter.draft ?? false,
    slug: metadata.slug || frontmatter.slug,
    pubDate: metadata.pubDate || frontmatter.pubDate,
    seo: metadata.seo || frontmatter.seo
  };

  // 如果没有描述，从内容中提取
  if (!finalData.description) {
    finalData.description = parsedContent.slice(0, 150).replace(/[#*\n]/g, ' ').trim() + '...';
  }

  return createPost(finalData, options);
}

/**
 * 简单的 HTML 到 Markdown 转换
 */
function htmlToMarkdown(html) {
  return html
    // 标题
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '#### $1\n\n')
    .replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '##### $1\n\n')
    .replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '###### $1\n\n')
    // 段落
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n')
    // 加粗和斜体
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    // 链接
    .replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    // 图片
    .replace(/<img[^>]*src=["']([^"']+)["'][^>]*alt=["']([^"']*)["'][^>]*\/?>/gi, '![$2]($1)')
    .replace(/<img[^>]*src=["']([^"']+)["'][^>]*\/?>/gi, '![]($1)')
    // 列表
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<\/?[ou]l[^>]*>/gi, '\n')
    // 代码
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, '```\n$1\n```\n')
    // 换行和水平线
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<hr\s*\/?>/gi, '\n---\n')
    // 清理剩余标签
    .replace(/<[^>]+>/g, '')
    // 清理多余空行
    .replace(/\n{3,}/g, '\n\n')
    .trim();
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
  CATEGORIES,
  getCategories,
  listPosts,
  getPost,
  createPost,
  createPostFromFile,
  updatePost,
  deletePost,
  unpublishPost,
  publishPost
};

