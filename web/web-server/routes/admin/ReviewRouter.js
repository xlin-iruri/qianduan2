// 评论管理接口
var express = require('express');
const ReviewController = require('../../controllers/admin/ReviewController');
var ReviewRouter = express.Router();

// 获取评论列表
ReviewRouter.get("/adminapi/review/list", ReviewController.getList);

// 删除评论
ReviewRouter.delete("/adminapi/review/:id", ReviewController.delList);

module.exports = ReviewRouter;
