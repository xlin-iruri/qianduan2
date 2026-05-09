// 个人信息模型
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PersonalInfoSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true,
    unique: true // 确保每个用户只有一条个人信息记录
  },
  gender: {
    type: Number,
    default: 0, // 0[保密],1[男],2[女]
    enum: [0, 1, 2] // 只允许这三个值
  },
  introduction: {
    type: String,
    default: '这是一个默认的个人简介，您可以在个人信息中修改。'
  },
  avatar: {
    type: String,
    default: ''
  },
  // 最近浏览记录
  browseHistory: [{
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'product',
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    productImage: {
      type: String,
      default: ''
    },
    productPrice: {
      type: Number,
      default: 0
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // 收藏
  favorites: [{
    productId: {
      type: Schema.Types.ObjectId,
      ref: 'product',
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    productImage: {
      type: String,
      default: ''
    },
    productPrice: {
      type: Number,
      default: 0
    },
    favoritedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // 历史订单
  orderHistory: [{
    orderId: {
      type: String,
      required: true
    },
    products: [{
      productId: {
        type: Schema.Types.ObjectId,
        ref: 'product',
        required: true
      },
      productName: {
        type: String,
        required: true
      },
      productImage: {
        type: String,
        default: ''
      },
      quantity: {
        type: Number,
        required: true,
        default: 1
      },
      price: {
        type: Number,
        required: true,
        default: 0
      }
    }],
    totalAmount: {
      type: Number,
      required: true
    },
    orderStatus: {
      type: Number,
      default: 1, // 1[待付款], 2[待发货], 3[待收货], 4[已完成], 5[已取消]
      enum: [1, 2, 3, 4, 5]
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // 收货地址
  addresses: [{
    name: String, // 收货人姓名
    phone: String, // 收货人手机号
    province: String, // 省份
    city: String, // 城市
    district: String, // 区/县
    address: String, // 详细地址
    isDefault: Boolean // 是否默认地址
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 每次更新时自动更新updatedAt字段
PersonalInfoSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 设置集合名称为'personal_info'
module.exports = mongoose.model('personal_info', PersonalInfoSchema, 'personal_info');