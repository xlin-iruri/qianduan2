// 收藏服务
const FavoriteModel = require('../../models/FavoriteModel');
const ProductModel = require('../../models/ProductModel');

const FavoriteService = {
  // 添加收藏
  addFavorite: async ({ userId, productId }) => {
    try {
      // 获取商品信息
      const product = await ProductModel.findById(productId);
      if (!product) {
        throw new Error('商品不存在');
      }
      
      // 创建收藏记录
      const favorite = await FavoriteModel.create({
        userId,
        productId,
        productInfo: {
          title: product.title,
          cover: product.cover,
          price: product.price,
          model: product.model
        }
      });
      
      return favorite;
    } catch (error) {
      if (error.code === 11000) {
        // 重复收藏
        throw new Error('该商品已添加到收藏');
      }
      throw error;
    }
  },
  
  // 取消收藏
  removeFavorite: async ({ userId, productId }) => {
    return await FavoriteModel.deleteOne({ userId, productId });
  },
  
  // 获取用户收藏列表
  getFavorites: async ({ userId, page = 1, pageSize = 10 }) => {
    const skip = (page - 1) * pageSize;
    
    const total = await FavoriteModel.countDocuments({ userId });
    const list = await FavoriteModel.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .exec();
    
    return { list, total, page, pageSize };
  },
  
  // 检查商品是否已被收藏
  checkFavorite: async ({ userId, productId }) => {
    const favorite = await FavoriteModel.findOne({ userId, productId });
    return !!favorite;
  }
};

module.exports = FavoriteService;
