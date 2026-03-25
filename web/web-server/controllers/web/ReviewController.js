const ReviewService = require('../../services/web/ReviewService');
const JWT = require('../../util/JWT');

const getUserIdFromToken = (req) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return null;
  
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
  const payload = JWT.verify(token);
  return payload ? payload._id : null;
};

const addReview = async (req, res) => {
  try {
    const { orderId, productId, rating, content, images, isAnonymous } = req.body;
    const userId = getUserIdFromToken(req);
    
    if (!userId) {
      return res.send({
        ActionType: 'ERROR',
        message: '请先登录'
      });
    }
    
    if (!orderId || !productId || !rating || !content) {
      return res.send({
        ActionType: 'ERROR',
        message: '缺少必要参数'
      });
    }
    
    if (rating < 1 || rating > 5) {
      return res.send({
        ActionType: 'ERROR',
        message: '评分必须在1-5之间'
      });
    }
    
    if (content.length > 500) {
      return res.send({
        ActionType: 'ERROR',
        message: '评价内容不能超过500字'
      });
    }
    
    const result = await ReviewService.addReview({
      orderId,
      productId,
      userId,
      rating,
      content,
      images,
      isAnonymous
    });
    
    if (result.success) {
      res.send({
        ActionType: 'OK',
        data: result.data,
        message: result.message
      });
    } else {
      res.send({
        ActionType: 'ERROR',
        message: result.message
      });
    }
  } catch (error) {
    console.error('添加评价失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '添加评价失败'
    });
  }
};

const getReviewList = async (req, res) => {
  try {
    const { productId, page, pageSize, rating, ratingMin, ratingMax, hasImage } = req.query;
    
    if (!productId) {
      return res.send({
        ActionType: 'ERROR',
        message: '缺少商品ID'
      });
    }
    
    const result = await ReviewService.getReviewList(productId, {
      page: page || 1,
      pageSize: pageSize || 10,
      rating: rating || null,
      ratingMin: ratingMin || null,
      ratingMax: ratingMax || null,
      hasImage: hasImage === 'true'
    });
    
    res.send({
      ActionType: 'OK',
      data: result.data
    });
  } catch (error) {
    console.error('获取评价列表失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '获取评价列表失败'
    });
  }
};

const getReviewStats = async (req, res) => {
  try {
    const { productId } = req.query;
    
    if (!productId) {
      return res.send({
        ActionType: 'ERROR',
        message: '缺少商品ID'
      });
    }
    
    const result = await ReviewService.getReviewStats(productId);
    
    res.send({
      ActionType: 'OK',
      data: result.data
    });
  } catch (error) {
    console.error('获取评价统计失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '获取评价统计失败'
    });
  }
};

const checkReviewed = async (req, res) => {
  try {
    const { orderId, productId } = req.query;
    const userId = getUserIdFromToken(req);
    
    if (!userId) {
      return res.send({
        ActionType: 'ERROR',
        message: '请先登录'
      });
    }
    
    if (!orderId || !productId) {
      return res.send({
        ActionType: 'ERROR',
        message: '缺少必要参数'
      });
    }
    
    const result = await ReviewService.checkReviewed(orderId, productId, userId);
    
    res.send({
      ActionType: 'OK',
      data: result.data
    });
  } catch (error) {
    console.error('检查评价状态失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '检查评价状态失败'
    });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    
    if (!userId) {
      return res.send({
        ActionType: 'ERROR',
        message: '请先登录'
      });
    }
    
    const { page, pageSize } = req.query;
    
    const result = await ReviewService.getUserReviews(userId, {
      page: page || 1,
      pageSize: pageSize || 10
    });
    
    res.send({
      ActionType: 'OK',
      data: result.data
    });
  } catch (error) {
    console.error('获取用户评价失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '获取用户评价失败'
    });
  }
};

const getUnreviewedProducts = async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    
    if (!userId) {
      return res.send({
        ActionType: 'ERROR',
        message: '请先登录'
      });
    }
    
    const result = await ReviewService.getUnreviewedProducts(userId);
    
    res.send({
      ActionType: 'OK',
      data: result.data
    });
  } catch (error) {
    console.error('获取待评价商品失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '获取待评价商品失败'
    });
  }
};

const uploadReviewImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.send({
        ActionType: 'ERROR',
        message: '请选择要上传的图片'
      });
    }
    
    const imageUrl = `/reviewuploads/${req.file.filename}`;
    
    res.send({
      ActionType: 'OK',
      data: {
        url: imageUrl
      }
    });
  } catch (error) {
    console.error('上传评价图片失败:', error);
    res.send({
      ActionType: 'ERROR',
      message: '上传图片失败'
    });
  }
};

module.exports = {
  addReview,
  getReviewList,
  getReviewStats,
  checkReviewed,
  getUserReviews,
  getUnreviewedProducts,
  uploadReviewImage
};
