/**
 * 请求日志中间件
 */

export function requestLogger(req, res, next) {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    const { method, originalUrl } = req;
    const { statusCode } = res;
    
    const statusColor = statusCode >= 400 ? '\x1b[31m' : statusCode >= 300 ? '\x1b[33m' : '\x1b[32m';
    const reset = '\x1b[0m';
    
    console.log(
      `[${timestamp}] ${method} ${originalUrl} ${statusColor}${statusCode}${reset} ${duration}ms`
    );
  });
  
  next();
}

