import { defineCollection, z } from 'astro:content';

// 博客分类定义
export const CATEGORIES = {
  tech: { name: '技术', slug: 'tech', description: '编程、开发、技术教程', icon: '💻' },
  ai: { name: 'AI', slug: 'ai', description: '人工智能、机器学习、大模型', icon: '🤖' },
  life: { name: '生活', slug: 'life', description: '生活随笔、感悟', icon: '🌿' },
  tools: { name: '工具', slug: 'tools', description: '效率工具、软件推荐', icon: '🛠️' },
  tutorial: { name: '教程', slug: 'tutorial', description: '详细教程、指南', icon: '📚' },
  thoughts: { name: '思考', slug: 'thoughts', description: '观点、思考、评论', icon: '💭' },
} as const;

export type CategorySlug = keyof typeof CATEGORIES;

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    category: z.array(z.enum(['tech', 'ai', 'life', 'tools', 'tutorial', 'thoughts'])).default(['tech']),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };

