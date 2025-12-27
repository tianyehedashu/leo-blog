/**
 * 构建部署路由
 * 提供构建和部署 API
 */

import { Router } from 'express';
import buildService from '../services/buildService.js';

const router = Router();

/**
 * GET /api/build/status
 * 获取构建状态
 */
router.get('/status', (req, res) => {
  const status = buildService.getBuildStatus();
  
  res.json({
    success: true,
    data: status
  });
});

/**
 * POST /api/build
 * 触发构建和部署
 */
router.post('/', async (req, res, next) => {
  try {
    const { deploy = true, purgeCache = true } = req.body;
    
    // 异步执行构建（立即返回）
    if (req.query.async === 'true') {
      buildService.buildAndDeploy({ deploy, purgeCache })
        .then(result => console.log('异步构建完成:', result))
        .catch(err => console.error('异步构建失败:', err));
      
      return res.json({
        success: true,
        message: '构建任务已启动（异步）',
        data: {
          async: true,
          checkStatus: '/api/build/status'
        }
      });
    }
    
    // 同步执行构建
    const result = await buildService.buildAndDeploy({ deploy, purgeCache });
    
    res.json({
      success: true,
      message: '构建部署完成',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/build/only
 * 仅构建（不部署）
 */
router.post('/only', async (req, res, next) => {
  try {
    const result = await buildService.build();
    
    res.json({
      success: true,
      message: '构建完成',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/build/deploy
 * 仅部署（不重新构建）
 */
router.post('/deploy', async (req, res, next) => {
  try {
    const result = await buildService.deploy();
    
    res.json({
      success: true,
      message: '部署完成',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/build/purge-cache
 * 清除 CDN 缓存
 */
router.post('/purge-cache', async (req, res, next) => {
  try {
    const { urls = [] } = req.body;
    const result = await buildService.purgeCache(urls);
    
    res.json({
      success: true,
      message: 'CDN 缓存已清除',
      data: result
    });
  } catch (error) {
    next(error);
  }
});

export default router;

