// 购物车控制器 - 每个商品对应一条记录
const CartService = require('../../services/web/CartService');
const JWT = require('../../util/JWT');

const CartController = {
  // 添加商品到购物车
  addToCart: async (req, res) => {
    try {
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      if (!payload) {
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 从请求中获取商品ID和数量
      const { productId, quantity = 1 } = req.body;

      // 调用服务层添加商品到购物车
      const items = await CartService.addToCart({
        userId: payload._id,
        productId,
        quantity
      });

      // 计算总价和总数量
      const totalPrice = items.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

      res.send({
        ActionType: 'OK',
        data: {
          cart: {
            userId: payload._id,
            items
          },
          totalItems,
          totalPrice
        },
        message: '商品已成功添加到购物车'
      });
    } catch (error) {
      res.send({
        code: '-1',
        error: error.message
      });
    }
  },

  // 获取用户购物车
  getCart: async (req, res) => {
    try {
      console.log('=== 购物车获取请求 ===')
      console.log('请求URL:', req.originalUrl)
      console.log('请求方法:', req.method)
      console.log('请求头:', req.headers)
      
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      console.log('提取到的token:', token)
      
      if (!token) {
        console.log('未提供token，返回401')
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      console.log('JWT验证结果:', payload)
      
      if (!payload) {
        console.log('token无效，返回401')
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 调用服务层获取购物车
      console.log('调用CartService.getCart，userId:', payload._id)
      const cart = await CartService.getCart({
        userId: payload._id
      });
      
      console.log('CartService.getCart返回:', cart)

      // 计算总价和总数量（为reduce提供初始值，处理空数组情况）
      const totalPrice = cart.items.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
      const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      
      console.log('计算结果 - totalPrice:', totalPrice, 'totalItems:', totalItems)

      const responseData = {
        ActionType: 'OK',
        data: {
          cart,
          totalItems,
          totalPrice
        }
      };
      
      console.log('返回响应:', JSON.stringify(responseData, null, 2))
      res.send(responseData);
    } catch (error) {
      console.error('=== 购物车获取错误 ===')
      console.error('错误信息:', error.message)
      console.error('错误堆栈:', error.stack)
      res.send({
        code: '-1',
        error: error.message
      });
    }
  },

  // 更新购物车商品数量
  updateQuantity: async (req, res) => {
    try {
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      if (!payload) {
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 从请求中获取商品ID和新数量
      const { productId, quantity } = req.body;

      // 调用服务层更新商品数量
      const items = await CartService.updateQuantity({
        userId: payload._id,
        productId,
        quantity
      });

      // 计算总价和总数量
      const totalPrice = items.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

      res.send({
        ActionType: 'OK',
        data: {
          cart: {
            userId: payload._id,
            items
          },
          totalItems,
          totalPrice
        },
        message: '购物车商品数量已更新'
      });
    } catch (error) {
      res.send({
        code: '-1',
        error: error.message
      });
    }
  },

  // 从购物车删除商品
  removeFromCart: async (req, res) => {
    try {
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      if (!payload) {
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 从请求中获取商品ID
      const { productId } = req.body;

      // 调用服务层删除商品
      const items = await CartService.removeFromCart({
        userId: payload._id,
        productId
      });

      // 计算总价和总数量
      const totalPrice = items.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

      res.send({
        ActionType: 'OK',
        data: {
          cart: {
            userId: payload._id,
            items
          },
          totalItems,
          totalPrice
        },
        message: '商品已从购物车删除'
      });
    } catch (error) {
      res.send({
        code: '-1',
        error: error.message
      });
    }
  },

  // 批量删除购物车商品
  removeMultiple: async (req, res) => {
    try {
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      if (!payload) {
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 从请求中获取商品ID数组
      const { productIds } = req.body;

      // 调用服务层批量删除商品
      const items = await CartService.removeMultiple({
        userId: payload._id,
        productIds
      });

      // 计算总价和总数量
      const totalPrice = items.reduce((sum, item) => sum + ((item.product?.price || 0) * item.quantity), 0);
      const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

      res.send({
        ActionType: 'OK',
        data: {
          cart: {
            userId: payload._id,
            items
          },
          totalItems,
          totalPrice
        },
        message: '已成功删除选中商品'
      });
    } catch (error) {
      res.send({
        code: '-1',
        error: error.message
      });
    }
  },

  // 清空购物车
  clearCart: async (req, res) => {
    try {
      // 验证用户是否登录
      const token = req.headers['authorization']?.split(' ')[1];
      if (!token) {
        return res.status(401).send({
          code: '-1',
          error: '未授权'
        });
      }

      const payload = JWT.verify(token);
      if (!payload) {
        return res.status(401).send({
          code: '-1',
          error: 'token过期或无效'
        });
      }

      // 调用服务层清空购物车
      const result = await CartService.clearCart({
        userId: payload._id
      });

      res.send({
        ActionType: 'OK',
        data: {
          cart: result,
          totalItems: 0,
          totalPrice: 0
        },
        message: '购物车已清空'
      });
    } catch (error) {
      res.send({
        code: '-1',
        error: error.message
      });
    }
  }
};

module.exports = CartController;