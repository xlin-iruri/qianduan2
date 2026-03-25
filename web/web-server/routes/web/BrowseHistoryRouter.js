// 浏览记录路由[企业官网]
var express = require('express');
const BrowseHistoryController = require('../../controllers/web/BrowseHistoryController');
var BrowseHistoryRouter = express.Router();

BrowseHistoryRouter.post("/webapi/history/add", BrowseHistoryController.addBrowseHistory) // 添加浏览记录
BrowseHistoryRouter.get("/webapi/history/list", BrowseHistoryController.getBrowseHistory) // 获取浏览记录
BrowseHistoryRouter.post("/webapi/history/clear", BrowseHistoryController.clearBrowseHistory) // 清空浏览记录

module.exports = BrowseHistoryRouter
