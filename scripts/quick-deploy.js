#!/usr/bin/env node
/**
 * 快速部署脚本
 * 跳过图片下载，直接构建 → 部署 → 清除 CDN 缓存
 */

import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

const server = 'linuxuser@149.28.118.59';
const remotePath = '/var/www/blog/';

console.log('');
console.log('============================================');
console.log('          快速部署博客');
console.log('============================================');
console.log('');

// 1. 构建项目
console.log('[1/3] 构建博客...');
try {
  execSync('npm run build', { 
    cwd: projectRoot, 
    stdio: 'inherit',
    shell: true 
  });
  console.log('    ✓ 构建成功');
} catch (error) {
  console.error('');
  console.error('[X] 构建失败!');
  process.exit(1);
}

console.log('');

// 2. 部署到服务器
console.log('[2/3] 部署到服务器...');
try {
  execSync(`scp -r dist/* "${server}:${remotePath}"`, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: true
  });
  console.log('    ✓ 部署成功');
} catch (error) {
  console.error('');
  console.error('[X] 部署失败!');
  process.exit(1);
}

console.log('');

// 3. 清除 CDN 缓存（可选，如果配置了 Cloudflare）
console.log('[3/3] 清除 CDN 缓存...');
try {
  // 尝试使用 PowerShell 脚本（Windows）
  if (process.platform === 'win32') {
    execSync('powershell -ExecutionPolicy Bypass -File scripts\\purge-cdn-cache.ps1 -All', {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: true
    });
  } else {
    // Linux/Mac 可以使用 curl 直接调用 Cloudflare API
    console.log('    (跳过 CDN 缓存清除，请在 Cloudflare 控制台手动清除)');
  }
} catch (error) {
  console.log('    (CDN 缓存清除失败，可忽略)');
}

console.log('');
console.log('============================================');
console.log('  部署完成!');
console.log('  https://blog.leodennis.top');
console.log('============================================');
console.log('');

