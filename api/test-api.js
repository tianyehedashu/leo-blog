/**
 * API 测试脚本
 * 用于测试博客 API 功能
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// 配置
const API_URL = process.env.API_URL || 'http://localhost:3001';
const API_KEY = process.env.BLOG_API_KEY || 'test-api-key';

// 颜色输出
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(type, message) {
  const color = colors[type] || colors.reset;
  console.log(`${color}${message}${colors.reset}`);
}

// 测试辅助函数
async function request(method, path, body = null, isFormData = false) {
  const headers = {
    'Authorization': `Bearer ${API_KEY}`
  };
  
  if (!isFormData && body) {
    headers['Content-Type'] = 'application/json';
  }
  
  const options = {
    method,
    headers
  };
  
  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }
  
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();
  
  return { status: response.status, data };
}

// 测试用例
async function runTests() {
  console.log('\n');
  log('blue', '═══════════════════════════════════════════════════════════');
  log('blue', '                    博客 API 测试                           ');
  log('blue', '═══════════════════════════════════════════════════════════');
  console.log('\n');

  let passed = 0;
  let failed = 0;
  const testSlug = `test-post-${Date.now()}`;

  // 测试 1: 健康检查
  try {
    log('yellow', '► 测试 1: 健康检查');
    const { status, data } = await request('GET', '/api/health');
    
    if (status === 200 && data.status === 'ok') {
      log('green', '  ✓ 健康检查通过');
      passed++;
    } else {
      throw new Error('健康检查失败');
    }
  } catch (err) {
    log('red', `  ✗ 健康检查失败: ${err.message}`);
    failed++;
  }

  // 测试 2: 创建文章
  try {
    log('yellow', '► 测试 2: 创建文章');
    const { status, data } = await request('POST', '/api/posts', {
      title: '测试文章 - API 创建',
      description: '这是一篇通过 API 创建的测试文章',
      content: `## 测试标题\n\n这是测试内容，用于验证 API 功能。\n\n### 代码示例\n\n\`\`\`javascript\nconsole.log('Hello API!');\n\`\`\``,
      tags: ['测试', 'API'],
      slug: testSlug,
      draft: true
    });
    
    if (status === 201 && data.success) {
      log('green', `  ✓ 文章创建成功: ${data.data.slug}`);
      passed++;
    } else {
      throw new Error(data.message || '创建失败');
    }
  } catch (err) {
    log('red', `  ✗ 创建文章失败: ${err.message}`);
    failed++;
  }

  // 测试 3: 获取文章列表
  try {
    log('yellow', '► 测试 3: 获取文章列表');
    const { status, data } = await request('GET', '/api/posts');
    
    if (status === 200 && data.success && Array.isArray(data.data.posts)) {
      log('green', `  ✓ 获取列表成功，共 ${data.data.total} 篇文章`);
      passed++;
    } else {
      throw new Error('获取列表失败');
    }
  } catch (err) {
    log('red', `  ✗ 获取列表失败: ${err.message}`);
    failed++;
  }

  // 测试 4: 获取单篇文章
  try {
    log('yellow', '► 测试 4: 获取单篇文章');
    const { status, data } = await request('GET', `/api/posts/${testSlug}`);
    
    if (status === 200 && data.success && data.data.slug === testSlug) {
      log('green', `  ✓ 获取文章成功: ${data.data.frontmatter.title}`);
      passed++;
    } else {
      throw new Error('获取文章失败');
    }
  } catch (err) {
    log('red', `  ✗ 获取文章失败: ${err.message}`);
    failed++;
  }

  // 测试 5: 更新文章
  try {
    log('yellow', '► 测试 5: 更新文章');
    const { status, data } = await request('PUT', `/api/posts/${testSlug}`, {
      title: '测试文章 - API 更新',
      description: '这是更新后的描述',
      featured: true
    });
    
    if (status === 200 && data.success) {
      log('green', `  ✓ 文章更新成功`);
      passed++;
    } else {
      throw new Error(data.message || '更新失败');
    }
  } catch (err) {
    log('red', `  ✗ 更新文章失败: ${err.message}`);
    failed++;
  }

  // 测试 6: 获取构建状态
  try {
    log('yellow', '► 测试 6: 获取构建状态');
    const { status, data } = await request('GET', '/api/build/status');
    
    if (status === 200 && data.success) {
      log('green', `  ✓ 获取构建状态成功`);
      passed++;
    } else {
      throw new Error('获取状态失败');
    }
  } catch (err) {
    log('red', `  ✗ 获取构建状态失败: ${err.message}`);
    failed++;
  }

  // 测试 7: 删除文章
  try {
    log('yellow', '► 测试 7: 删除文章');
    const { status, data } = await request('DELETE', `/api/posts/${testSlug}?deleteImages=true`);
    
    if (status === 200 && data.success && data.data.deleted) {
      log('green', `  ✓ 文章删除成功`);
      passed++;
    } else {
      throw new Error(data.message || '删除失败');
    }
  } catch (err) {
    log('red', `  ✗ 删除文章失败: ${err.message}`);
    failed++;
  }

  // 测试结果汇总
  console.log('\n');
  log('blue', '═══════════════════════════════════════════════════════════');
  log('blue', '                    测试结果汇总                            ');
  log('blue', '═══════════════════════════════════════════════════════════');
  console.log('\n');
  log('green', `  通过: ${passed}`);
  log('red', `  失败: ${failed}`);
  console.log('\n');

  if (failed === 0) {
    log('green', '🎉 所有测试通过！');
  } else {
    log('red', `⚠️ ${failed} 个测试失败，请检查问题。`);
    process.exit(1);
  }
}

// 运行测试
runTests().catch(err => {
  log('red', `测试执行出错: ${err.message}`);
  process.exit(1);
});

