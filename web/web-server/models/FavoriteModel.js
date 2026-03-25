// 收藏模型
const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema({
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
  // 收藏时间
  createdAt: {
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

// 创建复合索引，确保一个用户只能收藏一个商品一次
FavoriteSchema.index({ userId: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', FavoriteSchema);
