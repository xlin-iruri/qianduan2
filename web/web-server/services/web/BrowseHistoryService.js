// 浏览记录服务
const BrowseHistoryModel = require('../../models/BrowseHistoryModel');
const ProductModel = require('../../models/ProductModel');

const BrowseHistoryService = {
  // 添加浏览记录
  addBrowseHistory: async ({ userId, productId }) => {
    try {
      // 获取商品信息
      const product = await ProductModel.findById(productId);
      if (!product) {
        throw new Error('商品不存在');
      }
      
      // 更新或创建浏览记录
      const history = await BrowseHistoryModel.findOneAndUpdate(
        { userId, productId },
        {
          viewedAt: Date.now(),
          productInfo: {
            title: product.title,
            cover: product.cover,
            price: product.price,
            model: product.model
          }
        },
        { upsert: true, new: true }
      );
      
      return history;
    } catch (error) {
      throw error;
    }
  },
  
  // 获取用户浏览记录
  getBrowseHistory: async ({ userId, page = 1, pageSize = 10 }) => {
    const skip = (page - 1) * pageSize;
    
    const total = await BrowseHistoryModel.countDocuments({ userId });
    const list = await BrowseHistoryModel.find({ userId })
      .sort({ viewedAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .exec();
    
    return { list, total, page, pageSize };
  },
  
  // 清空用户浏览记录
  clearBrowseHistory: async ({ userId }) => {
    return await BrowseHistoryModel.deleteMany({ userId });
  }
};

module.exports = BrowseHistoryService;
