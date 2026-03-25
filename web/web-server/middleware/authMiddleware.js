const JWT = require('../util/JWT');

/**
 * 认证中间件
 * 验证用户是否登录
 */
const authMiddleware = (req, res, next) => {
  // 从请求头中获取 token
  const authHeader = req.headers['authorization'];
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      message: '未授权，请先登录'
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      code: 401,
      message: '未授权，请先登录'
    });
  }
  
  // 验证 token
  const payload = JWT.verify(token);
  
  if (!payload) {
    return res.status(401).json({
      code: 401,
      message: '登录已过期，请重新登录'
    });
  }
  
  // 将用户信息附加到请求对象
  req.userId = payload._id;
  req.username = payload.username;
  
  // 生成新的 token 并返回
  const newToken = JWT.generate({
    _id: payload._id,
    username: payload.username
  }, '7d');
  
  res.header('Authorization', newToken);
  
  next();
};

module.exports = {
  authMiddleware
};
