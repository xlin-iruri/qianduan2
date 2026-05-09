// 购物车服务 - 每个商品对应一条记录
const CartModel = require('../../models/CartModel');
const ProductModel = require('../../models/ProductModel');

const CartService = {
  // 添加商品到购物车
  addToCart: async ({ userId, productId, quantity = 1 }) => {
    try {
      // 检查商品是否存在
      const product = await ProductModel.findById(productId);
      if (!product) {
        throw new Error('商品不存在');
      }

      // 检查商品库存
      if (product.stock < quantity) {
        throw new Error('商品库存不足');
      }

      // 查找用户是否已有该商品在购物车中
      let cartItem = await CartModel.findOne({ userId, productId });

      if (cartItem) {
        // 如果已存在，更新数量和商品信息
        cartItem.quantity += quantity;
        cartItem.product = product;
        cartItem.productName = product.title;
      } else {
        // 如果不存在，创建新记录
        cartItem = new CartModel({
          userId,
          productId,
          productName: product.title,
          product,
          quantity
        });
      }

      // 保存购物车商品
      await cartItem.save();

      // 返回所有购物车商品
      return await CartModel.find({ userId });
    } catch (error) {
      throw error;
    }
  },

  // 获取用户购物车
  getCart: async ({ userId }) => {
    try {
      // 查找用户的所有购物车商品
      const items = await CartModel.find({ userId });
      
      // 确保每个商品都包含完整的商品信息
      const updatedItems = await Promise.all(items.map(async (item) => {
        // 从数据库中获取完整的商品信息
        const product = await ProductModel.findById(item.productId);
        if (product) {
          return {
            ...item.toObject(),
            product: product,
            productName: product.title,
            cover: product.cover,
            price: product.price
          };
        }
        return item.toObject();
      }));
      
      return {
        userId,
        items: updatedItems
      };
    } catch (error) {
      throw error;
    }
  },

  // 更新购物车商品数量
  updateQuantity: async ({ userId, productId, quantity }) => {
    try {
      // 查找购物车商品
      const cartItem = await CartModel.findOne({ userId, productId });
      if (!cartItem) {
        throw new Error('商品不在购物车中');
      }

      // 检查库存
      if (quantity > cartItem.product.stock) {
        throw new Error('商品库存不足');
      }

      // 更新数量
      cartItem.quantity = quantity;
      await cartItem.save();

      // 返回所有购物车商品
      return await CartModel.find({ userId });
    } catch (error) {
      throw error;
    }
  },

  // 删除购物车商品
  removeFromCart: async ({ userId, productId }) => {
    try {
      // 删除购物车商品
      await CartModel.deleteOne({ userId, productId });

      // 返回剩余购物车商品
      return await CartModel.find({ userId });
    } catch (error) {
      throw error;
    }
  },

  // 批量删除购物车商品
  removeMultiple: async ({ userId, productIds }) => {
    try {
      // 批量删除购物车商品
      await CartModel.deleteMany({ userId, productId: { $in: productIds } });

      // 返回剩余购物车商品
      return await CartModel.find({ userId });
    } catch (error) {
      throw error;
    }
  },

  // 清空购物车
  clearCart: async ({ userId }) => {
    try {
      // 清空购物车
      await CartModel.deleteMany({ userId });

      // 返回空购物车
      return { userId, items: [] };
    } catch (error) {
      throw error;
    }
  }
};

module.exports = CartService;