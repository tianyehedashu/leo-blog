/**
 * 构建部署服务
 * 服务器端：直接构建到 web 目录
 * 本地端：构建后通过 SSH 部署
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';

const execAsync = promisify(exec);
const __dirname = dirname(fileURLToPath(import.meta.url));
const BLOG_ROOT = join(__dirname, '..', '..');

// 检测运行环境：如果存在 DEPLOY_MODE=server 或在 Linux 且有 /var/www 则为服务器模式
const isServerMode = () => {
  if (process.env.DEPLOY_MODE === 'server') return true;
  if (process.env.DEPLOY_MODE === 'local') return false;
  // 自动检测：Linux + /var/www/blog 存在
  return process.platform === 'linux' && existsSync('/var/www/blog');
};

// 构建状态
let buildStatus = {
  isBuilding: false,
  lastBuild: null,
  lastDeploy: null,
  lastError: null,
  mode: null
};

/**
 * 获取构建状态
 */
export function getBuildStatus() {
  return { ...buildStatus };
}

/**
 * 执行 Astro 构建
 */
export async function build() {
  if (buildStatus.isBuilding) {
    throw createError(409, '构建正在进行中，请稍后再试');
  }

  buildStatus.isBuilding = true;
  buildStatus.lastError = null;
  buildStatus.mode = isServerMode() ? 'server' : 'local';

  try {
    console.log(`🔨 开始构建 (${buildStatus.mode} 模式)...`);
    
    const { stdout, stderr } = await execAsync('npm run build', {
      cwd: BLOG_ROOT,
      timeout: 5 * 60 * 1000, // 5 分钟超时
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });

    buildStatus.lastBuild = {
      success: true,
      timestamp: new Date().toISOString(),
      mode: buildStatus.mode,
      output: stdout,
      warnings: stderr || null
    };

    console.log('✅ 构建完成');
    
    return buildStatus.lastBuild;
  } catch (error) {
    buildStatus.lastError = {
      timestamp: new Date().toISOString(),
      message: error.message,
      stderr: error.stderr
    };
    
    console.error('❌ 构建失败:', error.message);
    throw createError(500, `构建失败: ${error.message}`);
  } finally {
    buildStatus.isBuilding = false;
  }
}

/**
 * 递归复制目录
 */
function copyDirSync(src, dest) {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }
  
  const entries = readdirSync(src);
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    const stat = statSync(srcPath);
    
    if (stat.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * 部署到目标位置
 * 服务器模式：直接复制到 web 目录
 * 本地模式：通过 SSH/SCP 远程部署
 */
export async function deploy() {
  const serverMode = isServerMode();
  
  if (serverMode) {
    // 服务器模式：直接复制文件
    return deployLocal();
  } else {
    // 本地模式：远程部署
    return deployRemote();
  }
}

/**
 * 服务器端本地部署（直接复制文件）
 */
async function deployLocal() {
  const webRoot = process.env.WEB_ROOT || '/var/www/blog';
  const distDir = join(BLOG_ROOT, 'dist');

  if (!existsSync(distDir)) {
    throw createError(500, '构建目录不存在，请先执行构建');
  }

  console.log(`📦 本地部署到 ${webRoot}...`);

  try {
    // 使用 rsync 本地同步（更高效）
    const { stdout, stderr } = await execAsync(
      `rsync -av --delete --exclude '.git' ${distDir}/ ${webRoot}/`,
      {
        cwd: BLOG_ROOT,
        timeout: 2 * 60 * 1000, // 2 分钟超时
        maxBuffer: 10 * 1024 * 1024
      }
    );

    buildStatus.lastDeploy = {
      success: true,
      timestamp: new Date().toISOString(),
      mode: 'server-local',
      target: webRoot,
      output: stdout,
      warnings: stderr || null
    };

    console.log('✅ 本地部署完成');
    
    return buildStatus.lastDeploy;
  } catch (error) {
    // rsync 失败时尝试直接复制
    console.log('⚠️ rsync 失败，尝试直接复制...');
    try {
      copyDirSync(distDir, webRoot);
      
      buildStatus.lastDeploy = {
        success: true,
        timestamp: new Date().toISOString(),
        mode: 'server-local-copy',
        target: webRoot,
        output: 'Copied via Node.js fs'
      };

      console.log('✅ 本地部署完成（使用 fs 复制）');
      return buildStatus.lastDeploy;
    } catch (copyError) {
      console.error('❌ 部署失败:', copyError.message);
      throw createError(500, `部署失败: ${copyError.message}`);
    }
  }
}

/**
 * 远程部署（通过 SSH/SCP）
 */
async function deployRemote() {
  const host = process.env.DEPLOY_HOST;
  const user = process.env.DEPLOY_USER;
  const path = process.env.DEPLOY_PATH;

  if (!host || !user || !path) {
    throw createError(500, '部署配置不完整，请检查 DEPLOY_HOST, DEPLOY_USER, DEPLOY_PATH 环境变量');
  }

  console.log(`📦 远程部署到 ${user}@${host}:${path}...`);

  try {
    // 检测操作系统并使用对应的命令
    const isWindows = process.platform === 'win32';
    let deployCommand;

    if (isWindows) {
      // Windows 使用 PowerShell 和 scp
      deployCommand = `powershell -Command "scp -r ./dist/* ${user}@${host}:${path}/"`;
    } else {
      // Linux/Mac 使用 rsync
      deployCommand = `rsync -avz --delete --exclude '.git' --exclude 'node_modules' dist/ ${user}@${host}:${path}/`;
    }

    const { stdout, stderr } = await execAsync(deployCommand, {
      cwd: BLOG_ROOT,
      timeout: 10 * 60 * 1000, // 10 分钟超时
      maxBuffer: 10 * 1024 * 1024
    });

    buildStatus.lastDeploy = {
      success: true,
      timestamp: new Date().toISOString(),
      mode: 'remote',
      target: `${user}@${host}:${path}`,
      output: stdout,
      warnings: stderr || null
    };

    console.log('✅ 远程部署完成');
    
    return buildStatus.lastDeploy;
  } catch (error) {
    console.error('❌ 部署失败:', error.message);
    throw createError(500, `部署失败: ${error.message}`);
  }
}

/**
 * 清除 Cloudflare CDN 缓存
 */
export async function purgeCache(urls = []) {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!zoneId || !apiToken) {
    console.log('⚠️ Cloudflare 配置不完整，跳过缓存清除');
    return { skipped: true, reason: 'Cloudflare 配置不完整' };
  }

  console.log('🧹 清除 CDN 缓存...');

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(
          urls.length > 0 
            ? { files: urls }
            : { purge_everything: true }
        )
      }
    );

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.errors?.[0]?.message || '缓存清除失败');
    }

    console.log('✅ CDN 缓存已清除');
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      purgedUrls: urls.length > 0 ? urls : 'all'
    };
  } catch (error) {
    console.error('❌ 缓存清除失败:', error.message);
    throw createError(500, `缓存清除失败: ${error.message}`);
  }
}

/**
 * 完整的构建部署流程
 */
export async function buildAndDeploy(options = {}) {
  const { deploy: shouldDeploy = true, purgeCache: shouldPurge = true } = options;
  
  const results = {
    build: null,
    deploy: null,
    cache: null
  };

  // 1. 构建
  results.build = await build();

  // 2. 部署
  if (shouldDeploy) {
    results.deploy = await deploy();
  }

  // 3. 清除缓存
  if (shouldPurge && shouldDeploy) {
    results.cache = await purgeCache();
  }

  return results;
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
  getBuildStatus,
  build,
  deploy,
  purgeCache,
  buildAndDeploy
};

