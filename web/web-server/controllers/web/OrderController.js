// 订单控制器
const OrderService = require('../../services/web/OrderService');
const JWT = require('../../util/JWT');
const { alipayConfig } = require('../../config/alipay.config');
const crypto = require('crypto');

// 生成RSA签名
function generateSign(params, privateKey) {
  const sortedParams = Object.keys(params).sort().reduce((obj, key) => {
    if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
      obj[key] = params[key];
    }
    return obj;
  }, {});
  
  const paramString = Object.entries(sortedParams)
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
  
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(paramString, 'utf8');
  return sign.sign(privateKey, 'base64');
}


// 创建订单
const createOrder = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID
        const userId = payload._id;
        const orderData = req.body;
        
        // 调用服务层创建订单
        const result = await OrderService.createOrder(userId, orderData);
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                data: {
                    orderId: result.orderId,
                    orderNumber: result.orderNumber
                },
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('创建订单失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '创建订单失败，请稍后重试'
        });
    }
};

// 获取订单列表
const getOrderList = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID
        const userId = payload._id;
        
        // 调用服务层获取订单列表
        const result = await OrderService.getOrderList(userId);
        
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
        console.error('获取订单列表失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '获取订单列表失败，请稍后重试'
        });
    }
};

// 获取订单详情
const getOrderDetail = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID和订单ID
        const userId = payload._id;
        const orderId = req.params.orderId;
        
        // 调用服务层获取订单详情
        const result = await OrderService.getOrderDetail(orderId, userId);
        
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
};

// 支付订单
const payOrder = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID和订单信息
        const userId = payload._id;
        const { orderNumber, requestId } = req.body;
        
        console.log('=== 支付订单 - 开始 ===');
        console.log('订单号:', orderNumber);
        console.log('用户ID:', userId);
        console.log('RequestID:', requestId);
        
        // 验证requestId
        if (!requestId) {
            console.error('缺少requestId');
            return res.json({
                ActionType: 'FAILED',
                error: '缺少requestId'
            });
        }
        
        // 调用服务层获取订单详情
        const orderResult = await OrderService.getOrderByOrderNumber(orderNumber, userId);
        if (orderResult.code !== 200) {
            console.error('获取订单失败:', orderResult.message);
            return res.json({
                ActionType: 'FAILED',
                error: orderResult.message
            });
        }

        const order = orderResult.data;
        console.log('获取订单成功:', order.orderNumber);
        
        // 校验订单状态（待支付）
        if (order.status !== 0) {
            console.error('订单状态错误，当前状态:', order.status);
            return res.json({
                ActionType: 'FAILED',
                error: '订单状态错误，仅待支付订单可发起支付'
            });
        }
        
        // 使用新的sendRequestToAlipay方法生成支付链接
        console.log('使用sendRequestToAlipay方法生成支付链接');
        const subject = order.products[0]?.name || `航模订单 ${order.orderNumber}`;
        const body = `订单包含 ${order.products.length} 件商品`;
        
        const payResult = await OrderService.sendRequestToAlipay(
            order.orderNumber,
            order.totalAmount,
            subject,
            body
        );
        
        if (payResult.code !== 200) {
            console.error('生成支付链接失败:', payResult.message);
            return res.json({
                ActionType: 'FAILED',
                error: payResult.message
            });
        }
        
        const payUrl = payResult.data.payUrl;
        const timeoutExpress = '15m';

        // 返回支付链接、订单状态及有效期提示
        res.json({
            ActionType: 'OK',
            data: {
                payUrl: payUrl,
                orderStatus: order.status,
                orderStatusText: '待支付',
                timeoutExpress: timeoutExpress,
                expireTime: new Date(Date.now() + 15 * 60 * 1000).toISOString()
            },
            message: '获取支付链接成功，支付链接有效期为15分钟'
        });
    } catch (error) {
        console.error('支付订单失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '支付订单失败，请稍后重试'
        });
    }
};

// 确认收货
const confirmReceipt = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID和订单ID
        const userId = payload._id;
        const { orderId } = req.body;
        
        // 调用服务层确认收货
        const result = await OrderService.confirmReceipt(orderId, userId);
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('确认收货失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '确认收货失败，请稍后重试'
        });
    }
};

// 取消订单
const cancelOrder = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取用户ID和订单ID
        const userId = payload._id;
        const { orderId } = req.body;
        
        // 调用服务层取消订单
        const result = await OrderService.cancelOrder(orderId, userId);
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('取消订单失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '取消订单失败，请稍后重试'
        });
    }
};

// 更新订单状态
const updateOrderStatus = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取订单号和状态
        const { orderNumber, orderStatus } = req.body;
        
        // 调用服务层更新订单状态
        const result = await OrderService.updateOrderStatus(orderNumber, orderStatus);
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('更新订单状态失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '更新订单状态失败，请稍后重试'
        });
    }
};

// 批量删除订单
const batchDelete = async (req, res) => {
    try {
        // 验证用户是否登录
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        // 获取订单ID列表
        const { orderIds } = req.body;
        
        // 调用服务层批量删除订单
        const result = await OrderService.batchDelete({ orderIds });
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                message: result.message,
                data: result.data
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('批量删除订单失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '批量删除订单失败，请稍后重试'
        });
    }
};

// 支付宝同步回调
const alipayReturn = async (req, res) => {
    try {
        console.log('=== 支付宝同步回调 - 开始 ===');
        
        // 获取支付宝返回的参数
        const alipayResult = req.query;
        console.log('支付宝同步回调参数:', alipayResult);
        
        // 注意：实际环境中需要使用SDK验证签名
        // 这里简化处理，直接检查交易状态
        const { out_trade_no, trade_status, trade_no } = alipayResult;
        
        console.log('订单号:', out_trade_no);
        console.log('交易状态:', trade_status);
        console.log('支付宝交易号:', trade_no);
        
        if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
            // 更新订单状态为已支付
            const updateResult = await OrderService.updateOrderStatusByOrderNumber(out_trade_no, 1);
            console.log('更新订单状态结果:', updateResult);
            
            // 跳转到支付成功页面
            const redirectUrl = `http://localhost:8080/#/pay-success?orderNumber=${out_trade_no}`;
            console.log('跳转到支付成功页面:', redirectUrl);
            res.redirect(redirectUrl);
        } else {
            // 支付失败
            console.error('支付失败，交易状态:', trade_status);
            const redirectUrl = `http://localhost:8080/#/order?payment=fail&orderNumber=${out_trade_no}`;
            console.log('跳转到订单页面:', redirectUrl);
            res.redirect(redirectUrl);
        }
    } catch (error) {
        console.error('支付宝同步回调失败:', error);
        const redirectUrl = `http://localhost:8081/#/models?payment=fail&error=${encodeURIComponent(error.message)}`;
        res.redirect(redirectUrl);
    }
};

// 支付宝异步回调
const alipayNotify = async (req, res) => {
    try {
        console.log('=== 支付宝异步回调 - 开始 ===');
        
        // 获取支付宝返回的参数
        const alipayResult = req.body;
        console.log('支付宝异步回调参数:', alipayResult);
        
        // 注意：实际环境中需要使用SDK验证签名
        // 这里简化处理，直接检查交易状态
        const { out_trade_no, trade_status, trade_no, total_amount, buyer_id } = alipayResult;
        
        console.log('订单号:', out_trade_no);
        console.log('交易状态:', trade_status);
        console.log('支付宝交易号:', trade_no);
        console.log('支付金额:', total_amount);
        console.log('买家ID:', buyer_id);
        
        if (trade_status === 'TRADE_SUCCESS' || trade_status === 'TRADE_FINISHED') {
            // 更新订单状态为已支付
            const updateResult = await OrderService.updateOrderStatusByOrderNumber(out_trade_no, 1);
            console.log('更新订单状态结果:', updateResult);
            
            // 增加商品销量
            const OrderModel = require('../../models/OrderModel');
            const order = await OrderModel.findOne({ orderNumber: out_trade_no });
            if (order) {
                const ProductModel = require('../../models/ProductModel');
                for (const product of order.products) {
                    try {
                        const productId = product.productId.toString();
                        await ProductModel.findByIdAndUpdate(productId, {
                            $inc: { sales: product.quantity }
                        });
                        console.log('增加销量成功 - 产品ID:', productId, '数量:', product.quantity);
                    } catch (error) {
                        console.error('增加销量失败:', error);
                    }
                }
            }
        }
        
        // 向支付宝返回成功响应
        res.send('success');
        console.log('=== 支付宝异步回调 - 结束 ===');
    } catch (error) {
        console.error('支付宝异步回调失败:', error);
        res.send('fail');
    }
};

const applyRefund = async (req, res) => {
    try {
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        const userId = payload._id;
        const { orderId, refundReason } = req.body;
        
        const result = await OrderService.applyRefund(orderId, userId, { refundReason });
        
        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                message: result.message
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('申请退款失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '申请退款失败，请稍后重试'
        });
    }
};

const queryRefund = async (req, res) => {
    try {
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        const userId = payload._id;
        const orderId = req.params.orderId;
        
        const result = await OrderService.queryRefund(orderId, userId);
        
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
        console.error('查询退款状态失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '查询退款状态失败，请稍后重试'
        });
    }
};

const getOrderStatus = async (req, res) => {
    try {
        const token = req.headers['authorization']?.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: '未授权'
            });
        }

        const payload = JWT.verify(token);
        if (!payload) {
            return res.status(401).json({
                ActionType: 'FAILED',
                error: 'token过期或无效'
            });
        }

        const userId = payload._id;
        const { orderNumber } = req.params;

        const result = await OrderService.getOrderByOrderNumber(orderNumber, userId);

        if (result.code === 200) {
            res.json({
                ActionType: 'OK',
                data: {
                    status: result.data.status,
                    paymentStatus: result.data.paymentStatus
                }
            });
        } else {
            res.json({
                ActionType: 'FAILED',
                error: result.message
            });
        }
    } catch (error) {
        console.error('查询订单状态失败:', error);
        res.status(500).json({
            ActionType: 'FAILED',
            error: '查询订单状态失败'
        });
    }
};

module.exports = {
    createOrder,
    getOrderList,
    getOrderDetail,
    payOrder,
    confirmReceipt,
    cancelOrder,
    updateOrderStatus,
    batchDelete,
    alipayReturn,
    alipayNotify,
    applyRefund,
    queryRefund,
    getOrderStatus
};