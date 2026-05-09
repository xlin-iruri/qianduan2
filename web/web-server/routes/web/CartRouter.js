// 购物车数据接口[企业官网]
var express = require('express');
const CartController = require('../../controllers/web/CartController');
var CartRouter = express.Router();

// 添加商品到购物车
CartRouter.post("/webapi/cart/add", CartController.addToCart);

// 获取购物车
CartRouter.get("/webapi/cart/get", CartController.getCart);

// 更新购物车商品数量
CartRouter.post("/webapi/cart/update-quantity", CartController.updateQuantity);

// 删除购物车商品
CartRouter.post("/webapi/cart/remove", CartController.removeFromCart);

// 批量删除购物车商品
CartRouter.post("/webapi/cart/remove-multiple", CartController.removeMultiple);

// 清空购物车
CartRouter.post("/webapi/cart/clear", CartController.clearCart);

module.exports = CartRouter;
