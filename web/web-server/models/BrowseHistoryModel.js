// 浏览记录模型
const mongoose = require('mongoose');

const BrowseHistorySchema = new mongoose.Schema({
  // 用户ID
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // 商品ID
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // 浏览时间
  viewedAt: {
    type: Date,
    default: Date.now
  },
  // 关联商品信息（可选，用于快速查询）
  productInfo: {
    title: String,
    cover: String,
    price: Number,
    model: String
  }
});

// 创建复合索引，用于优化查询
BrowseHistorySchema.index({ userId: 1, viewedAt: -1 });
// 创建唯一索引，确保同一个商品只保留最近一次浏览记录
BrowseHistorySchema.index({ userId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('BrowseHistory', BrowseHistorySchema);
