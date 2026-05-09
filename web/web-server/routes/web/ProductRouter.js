// 产品数据接口[企业官网]
var express = require('express');
const ProductController = require('../../controllers/web/ProductController');
var ProductRouter = express.Router();

ProductRouter.get("/webapi/product/list",ProductController.getList) // 获取产品列表
ProductRouter.get("/webapi/product/detail",ProductController.getDetail) // 获取产品详情
ProductRouter.get("/webapi/product/categories",ProductController.getCategories) // 获取分类列表

module.exports = ProductRouter