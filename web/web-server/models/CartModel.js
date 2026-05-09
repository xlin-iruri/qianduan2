// 购物车模型
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// 购物车Schema - 每个商品对应一条记录
const CartSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  product: {
    type: Schema.Types.Mixed,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 每次更新购物车时更新updatedAt字段
CartSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 导出购物车模型
module.exports = mongoose.model('Cart', CartSchema);