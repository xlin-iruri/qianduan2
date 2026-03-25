const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ReviewSchema = new Schema({
  orderId: {
    type: Schema.Types.ObjectId,
    ref: 'order',
    required: true
  },
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'product',
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  images: [{
    type: String
  }],
  isAnonymous: {
    type: Boolean,
    default: false
  },
  reply: {
    type: String
  },
  replyTime: {
    type: Date
  }
}, {
  timestamps: true
});

ReviewSchema.index({ productId: 1, createdAt: -1 });
ReviewSchema.index({ orderId: 1, productId: 1, userId: 1 }, { unique: true });

const ReviewModel = mongoose.model('Review', ReviewSchema);

module.exports = ReviewModel;
