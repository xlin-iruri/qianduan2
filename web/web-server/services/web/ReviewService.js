const ReviewModel = require('../../models/ReviewModel');
const ProductModel = require('../../models/ProductModel');
const OrderModel = require('../../models/OrderModel');
const UserModel = require('../../models/UserModel');

const ReviewService = {
  addReview: async (reviewData) => {
    const { orderId, productId, userId, rating, content, images, isAnonymous } = reviewData;
    
    const existingReview = await ReviewModel.findOne({
      orderId,
      productId,
      userId
    });
    
    if (existingReview) {
      return { success: false, message: '您已经评价过该商品' };
    }
    
    const review = new ReviewModel({
      orderId,
      productId,
      userId,
      rating,
      content,
      images: images || [],
      isAnonymous: isAnonymous || false
    });
    
    await review.save();
    
    await updateProductRating(productId);
    
    return { success: true, data: review, message: '评价成功' };
  },
  
  getReviewList: async (productId, { page = 1, pageSize = 10, rating = null, ratingMin = null, ratingMax = null, hasImage = false }) => {
    const query = { productId };
    
    if (rating) {
      query.rating = parseInt(rating);
    }
    
    if (ratingMin !== null && ratingMax !== null) {
      query.rating = { $gte: parseInt(ratingMin), $lte: parseInt(ratingMax) };
    }
    
    if (hasImage) {
      query.images = { $exists: true, $ne: [] };
    }
    
    const total = await ReviewModel.countDocuments(query);
    
    const reviews = await ReviewModel.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(parseInt(pageSize))
      .populate('userId', 'username avatar')
      .populate('productId', 'title cover');
    
    const formattedReviews = reviews.map(review => {
      const reviewObj = review.toObject();
      if (reviewObj.isAnonymous && reviewObj.userId) {
        reviewObj.userId.username = reviewObj.userId.username.charAt(0) + '***' + reviewObj.userId.username.charAt(reviewObj.userId.username.length - 1);
        reviewObj.userId.avatar = '';
      }
      return reviewObj;
    });
    
    return {
      success: true,
      data: {
        list: formattedReviews,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    };
  },
  
  getReviewStats: async (productId) => {
    const stats = await ReviewModel.aggregate([
      { $match: { productId: mongoose.Types.ObjectId(productId) } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          avgRating: { $avg: '$rating' },
          ratingDistribution: {
            $push: '$rating'
          }
        }
      }
    ]);
    
    if (stats.length === 0) {
      return {
        success: true,
        data: {
          totalReviews: 0,
          avgRating: 0,
          ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        }
      };
    }
    
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    stats[0].ratingDistribution.forEach(rating => {
      distribution[rating]++;
    });
    
    return {
      success: true,
      data: {
        totalReviews: stats[0].totalReviews,
        avgRating: Math.round(stats[0].avgRating * 10) / 10,
        ratingDistribution: distribution
      }
    };
  },
  
  checkReviewed: async (orderId, productId, userId) => {
    const review = await ReviewModel.findOne({
      orderId,
      productId,
      userId
    });
    
    return {
      success: true,
      data: {
        reviewed: !!review,
        review: review || null
      }
    };
  },
  
  getUserReviews: async (userId, { page = 1, pageSize = 10 }) => {
    const total = await ReviewModel.countDocuments({ userId });
    
    const reviews = await ReviewModel.find({ userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(parseInt(pageSize))
      .populate('productId', 'title cover price');
    
    return {
      success: true,
      data: {
        list: reviews,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    };
  },
  
  getUnreviewedProducts: async (userId) => {
    const completedOrders = await OrderModel.find({
      userId,
      status: 3
    }).populate('products.productId', 'title cover price');
    
    const reviewedProductIds = await ReviewModel.find({ userId }).distinct('productId');
    
    const unreviewedProducts = [];
    
    completedOrders.forEach(order => {
      order.products.forEach(item => {
        if (item.productId && !reviewedProductIds.includes(item.productId._id.toString())) {
          unreviewedProducts.push({
            orderId: order._id,
            orderNumber: order.orderNumber,
            product: item.productId,
            quantity: item.quantity
          });
        }
      });
    });
    
    return {
      success: true,
      data: unreviewedProducts
    };
  }
};

async function updateProductRating(productId) {
  const stats = await ReviewModel.aggregate([
    { $match: { productId: mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);
  
  if (stats.length > 0) {
    await ProductModel.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      ratingCount: stats[0].count
    });
  }
}

const mongoose = require('mongoose');

module.exports = ReviewService;
