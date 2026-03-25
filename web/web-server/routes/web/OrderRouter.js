// 订单路由
const express = require('express');
const router = express.Router();
const { createOrder, getOrderList, getOrderDetail, payOrder, confirmReceipt, cancelOrder, updateOrderStatus, batchDelete, alipayReturn, alipayNotify, applyRefund, queryRefund, getOrderStatus } = require('../../controllers/web/OrderController');

// 创建订单
router.post('/webapi/order/create', createOrder);

// 获取订单列表
router.get('/webapi/order/list', getOrderList);

// 获取订单详情
router.get('/webapi/order/detail/:orderId', getOrderDetail);

// 通过订单号获取订单详情（支持前端轮询）
router.post('/webapi/order/detail', async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = require('../../util/JWT').verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID和订单号
        const userId = payload._id;
        const { orderNumber } = req.body;
        
        // 调用服务层获取订单详情
        const OrderService = require('../../services/web/OrderService');
        const result = await OrderService.getOrderByOrderNumber(orderNumber, userId);
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                data: result.data,
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('获取订单详情失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '获取订单详情失败，请稍后重试'
        });
    }
});

// 支付订单
router.post('/webapi/order/pay', payOrder);

// 确认收货
router.post('/webapi/order/confirm', confirmReceipt);

// 取消订单
router.post('/webapi/order/cancel', cancelOrder);

// 更新订单状态
router.post('/webapi/order/updateOrderStatus', updateOrderStatus);

// 批量删除订单
router.post('/webapi/order/batchDelete', batchDelete);

router.post('/webapi/order/refund/apply', applyRefund);

router.get('/webapi/order/refund/query/:orderId', queryRefund);

router.get('/webapi/order/status/:orderNumber', getOrderStatus);

router.get('/alipay/return', alipayReturn);

// 支付宝异步回调
router.post('/alipay/notify', alipayNotify);

// 支付宝回调到/api/alipay/toSuccess
router.get('/api/alipay/toSuccess', alipayReturn);
router.post('/api/alipay/toSuccess', alipayNotify);

// 支付宝回调到/api/alipay/return和/api/alipay/notify
router.get('/api/alipay/return', alipayReturn);
router.post('/api/alipay/notify', alipayNotify);

module.exports = router;