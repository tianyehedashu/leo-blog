/**
 * API 认证中间件
 * 使用 Bearer Token 认证
 */

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  const apiKey = process.env.BLOG_API_KEY;

  if (!apiKey) {
    console.error('警告: BLOG_API_KEY 未配置');
    return res.status(500).json({
      success: false,
      error: 'Server Configuration Error',
      message: 'API 密钥未配置'
    });
  }

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: '缺少 Authorization 请求头'
    });
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: '无效的认证格式，请使用 Bearer Token'
    });
  }

  if (token !== apiKey) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'API 密钥无效'
    });
  }

  next();
}

