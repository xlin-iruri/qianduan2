// 订单接口
var express = require('express');
const OrderController = require('../../controllers/admin/OrderController');
var OrderRouter = express.Router();

// 获取订单列表
OrderRouter.get("/adminapi/order/list", OrderController.getList);

// 获取单个订单详情
OrderRouter.get("/adminapi/order/list/:id", OrderController.getList);

// 更新订单状态
OrderRouter.put("/adminapi/order/updateStatus", OrderController.updateStatus);

// 创建订单（供后台测试或特殊情况使用）
OrderRouter.post("/adminapi/order/add", OrderController.add);

// 删除订单
OrderRouter.delete("/adminapi/order/list/:id", OrderController.delList);

// 更新订单信息
OrderRouter.post("/adminapi/order/update", OrderController.updateOrder);

// 获取订单状态统计
OrderRouter.get("/adminapi/order/statusStats", OrderController.getStatusStats);

// 获取状态更新日志
OrderRouter.get("/adminapi/order/statusLog", OrderController.getStatusLog);

// 批量更新订单状态
OrderRouter.post("/adminapi/order/batchUpdateStatus", OrderController.batchUpdateStatus);

// 批量删除订单
OrderRouter.post("/adminapi/order/batchDelete", OrderController.batchDelete);

OrderRouter.get("/adminapi/order/refund/list", OrderController.getRefundList);

OrderRouter.post("/adminapi/order/refund/process", OrderController.processRefund);

OrderRouter.post("/adminapi/order/ship", OrderController.shipOrder);

OrderRouter.post("/adminapi/order/logistics/update", OrderController.updateLogistics);

OrderRouter.get("/adminapi/order/logistics/companies", OrderController.getLogisticsCompanies);

module.exports = OrderRouter;