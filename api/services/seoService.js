/**
 * SEO 优化服务
 * 自动生成元数据、结构化数据、Open Graph 标签
 */

/**
 * 生成 SEO 优化的元数据
 */
export function generateSEOMetadata(post, options = {}) {
  const {
    siteUrl = process.env.SITE_URL || 'https://blog.leodennis.top',
    siteName = process.env.SITE_NAME || 'Leo Dennis Blog',
    authorName = process.env.AUTHOR_NAME || 'Leo Dennis',
    defaultOgImage = '/og-image.png'
  } = options;

  const {
    title,
    description,
    slug,
    heroImage,
    tags = [],
    pubDate,
    updatedDate,
    seo = {}
  } = post;

  // Meta 标题（最大 60 字符）
  const metaTitle = seo.metaTitle || truncateText(title, 55) + ' | ' + siteName;
  
  // Meta 描述（最大 160 字符）
  const metaDescription = seo.metaDescription || truncateText(description, 155);
  
  // 关键词
  const keywords = seo.keywords || [...tags, siteName, authorName];
  
  // 规范 URL
  const canonicalUrl = seo.canonical || `${siteUrl}/posts/${slug}`;
  
  // OG 图片
  const ogImage = seo.ogImage || heroImage || defaultOgImage;
  const ogImageUrl = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;

  return {
    meta: {
      title: metaTitle,
      description: metaDescription,
      keywords: keywords.join(', '),
      canonical: canonicalUrl,
      robots: seo.noIndex ? 'noindex, nofollow' : 'index, follow'
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title: truncateText(title, 65),
      description: truncateText(description, 200),
      image: ogImageUrl,
      siteName: siteName,
      locale: 'zh_CN',
      article: {
        publishedTime: pubDate,
        modifiedTime: updatedDate || pubDate,
        author: authorName,
        tags: tags
      }
    },
    twitter: {
      card: 'summary_large_image',
      title: truncateText(title, 65),
      description: truncateText(description, 200),
      image: ogImageUrl
    },
    structuredData: generateStructuredData(post, { siteUrl, siteName, authorName, ogImageUrl })
  };
}

/**
 * 生成结构化数据 (JSON-LD)
 */
export function generateStructuredData(post, options = {}) {
  const {
    siteUrl = process.env.SITE_URL || 'https://blog.leodennis.top',
    siteName = process.env.SITE_NAME || 'Leo Dennis Blog',
    authorName = process.env.AUTHOR_NAME || 'Leo Dennis',
    ogImageUrl
  } = options;

  const {
    title,
    description,
    slug,
    heroImage,
    pubDate,
    updatedDate,
    tags = []
  } = post;

  const articleUrl = `${siteUrl}/posts/${slug}`;
  const imageUrl = ogImageUrl || (heroImage ? `${siteUrl}${heroImage}` : `${siteUrl}/og-image.png`);

  // Article Schema
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: description,
    image: imageUrl,
    datePublished: formatDate(pubDate),
    dateModified: formatDate(updatedDate || pubDate),
    author: {
      '@type': 'Person',
      name: authorName,
      url: `${siteUrl}/about`
    },
    publisher: {
      '@type': 'Organization',
      name: siteName,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/favicon.svg`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl
    },
    keywords: tags.join(', ')
  };

  // BreadcrumbList Schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '首页',
        item: siteUrl
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: '文章',
        item: `${siteUrl}/posts`
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: articleUrl
      }
    ]
  };

  return {
    article: articleSchema,
    breadcrumb: breadcrumbSchema
  };
}

/**
 * 优化文章内容的 SEO
 */
export function optimizeContent(content, options = {}) {
  let optimizedContent = content;

  // 1. 为图片添加 alt 属性（如果缺失）
  optimizedContent = optimizedContent.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    (match, alt, src) => {
      if (!alt || alt.trim() === '') {
        // 从文件名生成 alt
        const filename = src.split('/').pop().replace(/\.[^.]+$/, '');
        const generatedAlt = filename.replace(/[-_]/g, ' ');
        return `![${generatedAlt}](${src})`;
      }
      return match;
    }
  );

  // 2. 为外部链接添加 rel 属性
  optimizedContent = optimizedContent.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
    (match, text, url) => {
      // 检查是否是外部链接
      const siteUrl = process.env.SITE_URL || 'https://blog.leodennis.top';
      if (!url.startsWith(siteUrl)) {
        return `[${text}](${url}){:target="_blank" rel="noopener noreferrer"}`;
      }
      return match;
    }
  );

  return optimizedContent;
}

/**
 * 生成文章摘要
 */
export function generateExcerpt(content, maxLength = 200) {
  // 移除 Markdown 语法
  let text = content
    .replace(/^#+\s+.+$/gm, '') // 移除标题
    .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // 保留链接文字
    .replace(/[*_`~]/g, '') // 移除格式符号
    .replace(/>\s?.+/g, '') // 移除引用
    .replace(/```[\s\S]*?```/g, '') // 移除代码块
    .replace(/`[^`]+`/g, '') // 移除行内代码
    .replace(/\n+/g, ' ') // 合并换行
    .trim();

  return truncateText(text, maxLength);
}

/**
 * 估算阅读时间（分钟）
 */
export function estimateReadingTime(content, wordsPerMinute = 300) {
  // 计算中文字符数
  const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) || []).length;
  // 计算英文单词数
  const englishWords = (content.match(/[a-zA-Z]+/g) || []).length;
  
  // 中文阅读速度约 300-500 字/分钟，英文约 200-250 词/分钟
  const minutes = Math.ceil((chineseChars / 400) + (englishWords / 200));
  
  return Math.max(1, minutes);
}

/**
 * 截断文本
 */
function truncateText(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3).trim() + '...';
}

/**
 * 格式化日期为 ISO 格式
 */
function formatDate(date) {
  if (!date) return new Date().toISOString();
  const d = new Date(date);
  return d.toISOString();
}

export default {
  generateSEOMetadata,
  generateStructuredData,
  optimizeContent,
  generateExcerpt,
  estimateReadingTime
};

