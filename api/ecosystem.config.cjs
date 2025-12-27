/**
 * PM2 进程管理配置
 * 用于服务器部署
 */

module.exports = {
  apps: [
    {
      name: 'blog-api',
      script: './api/server.js',
      cwd: '/var/www/blog-source',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        BLOG_API_PORT: 3001
      },
      env_file: '.env',
      error_file: '/var/log/blog-api/error.log',
      out_file: '/var/log/blog-api/access.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true
    }
  ]
};

