// 收藏路由[企业官网]
var express = require('express');
const FavoriteController = require('../../controllers/web/FavoriteController');
var FavoriteRouter = express.Router();

FavoriteRouter.post("/webapi/favorite/add", FavoriteController.addFavorite) // 添加收藏
FavoriteRouter.post("/webapi/favorite/remove", FavoriteController.removeFavorite) // 取消收藏
FavoriteRouter.get("/webapi/favorite/list", FavoriteController.getFavorites) // 获取收藏列表
FavoriteRouter.get("/webapi/favorite/check", FavoriteController.checkFavorite) // 检查是否已收藏

module.exports = FavoriteRouter
