// 订单服务
const OrderModel = require('../../models/OrderModel');
const ProductModel = require('../../models/ProductModel');
const CartModel = require('../../models/CartModel');

// 生成订单号
const generateOrderNumber = () => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${timestamp}${random}`;
};

// 订单状态流转规则：当前状态 -> 允许转换的状态
const statusFlowRules = {
    0: [1, 4], // 待支付 -> 待发货、已取消
    1: [2, 4], // 待发货 -> 已发货、已取消
    2: [3, 4], // 已发货 -> 已完成、已取消
    3: [],     // 已完成 -> 无
    4: []      // 已取消 -> 无
};

// 创建订单
const createOrder = async (userId, orderData) => {
    try {
        const { products, address, paymentMethod, remark } = orderData;
        
        // 验证产品库存并获取产品信息
        const productIds = products.map(item => item.productId);
        const productInfos = await ProductModel.find({ _id: { $in: productIds } });
        
        if (productInfos.length !== productIds.length) {
            throw new Error('部分商品不存在');
        }
        
        // 检查库存
        for (const item of products) {
            const product = productInfos.find(p => p._id.toString() === item.productId);
            if (!product) {
                throw new Error(`商品 ${item.productId} 不存在`);
            }
            if (product.stock < item.quantity) {
                throw new Error(`商品 ${product.title} 库存不足`);
            }
        }
        
        // 计算总金额
        let totalAmount = 0;
        const orderProducts = [];
        
        for (const item of products) {
            const product = productInfos.find(p => p._id.toString() === item.productId);
            const subtotal = product.price * item.quantity;
            totalAmount += subtotal;
            
            orderProducts.push({
                productId: product._id,
                name: product.title,
                price: product.price,
                quantity: item.quantity,
                image: product.cover
            });
        }
        
        // 创建订单
        const orderNumber = generateOrderNumber();
        const newOrderData = {
            userId: userId,
            orderNumber: orderNumber,
            products: orderProducts,
            totalAmount: totalAmount,
            status: 0, // 待付款
            paymentMethod: paymentMethod,
            paymentStatus: 0, // 未支付
            createTime: new Date(),
            remark: remark
        };
        
        // 只有当地址存在时才添加地址信息
        if (address) {
            newOrderData.address = {
                recipient: address.name,
                phone: address.phone,
                province: address.province,
                city: address.city,
                district: address.district,
                detail: address.street
            };
        }
        
        const order = new OrderModel(newOrderData);
        
        // 保存订单
        await order.save();
        
        // 更新产品库存
        for (const item of products) {
            // 确保使用字符串形式的产品ID
            const productId = item.productId.toString();
            await ProductModel.findByIdAndUpdate(productId, {
                $inc: { stock: -item.quantity }
            });
        }
        
        // 清空购物车
        await CartModel.updateOne(
            { userId: userId },
            { $set: { items: [] } }
        );
        
        return {
            code: 200,
            message: '订单创建成功',
            orderId: order._id,
            orderNumber: orderNumber
        };
    } catch (error) {
        console.error('创建订单失败:', error);
        return {
            code: 500,
            message: error.message || '创建订单失败'
        };
    }
};

// 获取订单列表
const getOrderList = async (userId) => {
    try {
        // 查询用户的所有订单
        const orders = await OrderModel.find({ userId: userId })
            .sort({ createTime: -1 }); // 按创建时间倒序
        
        return {
            code: 200,
            message: '获取订单列表成功',
            data: orders
        };
    } catch (error) {
        console.error('获取订单列表失败:', error);
        return {
            code: 500,
            message: '获取订单列表失败'
        };
    }
};

// 获取订单详情
const getOrderDetail = async (orderId, userId) => {
    try {
        // 查询订单详情，确保订单属于当前用户
        const order = await OrderModel.findOne({ 
            _id: orderId,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        return {
            code: 200,
            message: '获取订单详情成功',
            data: order
        };
    } catch (error) {
        console.error('获取订单详情失败:', error);
        return {
            code: 500,
            message: '获取订单详情失败'
        };
    }
};

// 支付订单
const payOrder = async (orderIdentifiers, userId) => {
    try {
        const { orderId, orderNumber } = orderIdentifiers;
        
        console.log('=== 支付订单 - 开始 ===');
        console.log('订单标识:', { orderId, orderNumber });
        console.log('用户ID:', userId);
        
        // 构建查询条件，支持orderId或orderNumber
        const query = { userId: userId };
        if (orderId) {
            query._id = orderId;
            console.log('使用orderId查询:', orderId);
        } else if (orderNumber) {
            query.orderNumber = orderNumber;
            console.log('使用orderNumber查询:', orderNumber);
        } else {
            console.error('缺少订单标识');
            return {
                code: 400,
                message: '缺少订单标识'
            };
        }
        
        // 获取当前订单
        const order = await OrderModel.findOne(query);
        
        if (!order) {
            console.error('订单不存在');
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        console.log('找到订单:', order._id, '当前状态:', order.status);
        
        const currentStatus = order.status;
        
        // 检查状态流转规则
        if (!statusFlowRules[currentStatus]?.includes(1)) {
            console.error(`状态流转不允许：从 ${currentStatus} 到 1`);
            return {
                code: 400,
                message: `状态流转不允许：从 ${currentStatus} 到 1`
            };
        }
        
        // 更新订单状态
        const now = new Date();
        console.log('更新订单状态 - 开始');
        const orderUpdateResult = await OrderModel.updateOne(
            { _id: order._id },
            {
                status: 1, // 待发货
                paymentStatus: 1, // 已支付
                paymentTime: now
            }
        );
        console.log('更新订单状态 - 结果:', orderUpdateResult);
        
        // 增加商品销量
        console.log('=== 支付订单 - 开始增加销量 ===');
        console.log('订单商品列表:', order.products);
        for (const product of order.products) {
            console.log('处理商品:', product);
            try {
                // 确保使用字符串形式的产品ID
                const productId = product.productId.toString();
                console.log('更新销量 - 产品ID:', productId, '数量:', product.quantity);
                
                // 先查询商品当前状态
                const beforeProduct = await ProductModel.findById(productId);
                console.log('更新销量 - 商品当前状态:', beforeProduct);
                
                // 更新销量
                const updateResult = await ProductModel.findByIdAndUpdate(productId, {
                    $inc: { sales: product.quantity }
                }, { new: true });
                
                console.log('更新销量 - 结果:', updateResult);
                
                // 再次查询验证
                const afterProduct = await ProductModel.findById(productId);
                console.log('更新销量 - 商品更新后状态:', afterProduct);
                
            } catch (error) {
                console.error('更新销量失败:', error);
            }
        }
        console.log('=== 支付订单 - 销量增加完成 ===');
        
        return {
            code: 200,
            message: '支付成功'
        };
    } catch (error) {
        console.error('支付订单失败:', error);
        return {
            code: 500,
            message: '支付订单失败'
        };
    }
};

// 确认收货
const confirmReceipt = async (orderId, userId) => {
    try {
        // 获取当前订单
        const order = await OrderModel.findOne({ 
            _id: orderId,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        const currentStatus = order.status;
        
        // 检查状态流转规则
        if (!statusFlowRules[currentStatus]?.includes(3)) {
            return {
                code: 400,
                message: `状态流转不允许：从 ${currentStatus} 到 3`
            };
        }
        
        // 更新订单状态
        const now = new Date();
        await OrderModel.updateOne(
            { _id: orderId },
            {
                status: 3, // 已完成
                completeTime: now
            }
        );
        
        return {
            code: 200,
            message: '确认收货成功'
        };
    } catch (error) {
        console.error('确认收货失败:', error);
        return {
            code: 500,
            message: '确认收货失败'
        };
    }
};

// 取消订单
const cancelOrder = async (orderId, userId) => {
    try {
        // 获取当前订单
        const order = await OrderModel.findOne({ 
            _id: orderId,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        const currentStatus = order.status;
        
        // 检查状态流转规则
        if (!statusFlowRules[currentStatus]?.includes(4)) {
            return {
                code: 400,
                message: `状态流转不允许：从 ${currentStatus} 到 4`
            };
        }
        
        // 恢复产品库存
        for (const product of order.products) {
            // 恢复库存
            await ProductModel.findByIdAndUpdate(product.productId, {
                $inc: { stock: product.quantity }
            });
            
            // 如果订单已经支付，减少销量
            if (order.paymentStatus === 1) {
                // 确保使用字符串形式的产品ID
                const productId = product.productId.toString();
                await ProductModel.findByIdAndUpdate(productId, {
                    $inc: { sales: -product.quantity }
                });
            }
        }
        
        // 更新订单状态
        await OrderModel.updateOne(
            { _id: orderId },
            {
                status: 4, // 已取消
                paymentStatus: 0, // 保持未支付
                completeTime: new Date()
            }
        );
        
        return {
            code: 200,
            message: '取消订单成功'
        };
    } catch (error) {
        console.error('取消订单失败:', error);
        return {
            code: 500,
            message: '取消订单失败'
        };
    }
};

// 更新订单状态
const updateOrderStatus = async (orderNumber, status) => {
    try {
        // 根据订单号更新状态
        await OrderModel.updateOne(
            { orderNumber: orderNumber },
            { status: status }
        );
        
        return {
            code: 200,
            message: '订单状态更新成功'
        };
    } catch (error) {
        console.error('更新订单状态失败:', error);
        return {
            code: 500,
            message: '更新订单状态失败'
        };
    }
};

// 自动取消超过30分钟未支付的订单
const autoCancelOrders = async () => {
    try {
        // 计算30分钟前的时间
        const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
        
        // 查询30分钟前创建的、状态为待支付(0)的订单
        const ordersToCancel = await OrderModel.find({
            status: 0, // 待支付
            createTime: { $lte: thirtyMinutesAgo }
        });
        
        // 如果没有需要取消的订单，直接返回
        if (ordersToCancel.length === 0) {
            return {
                code: 200,
                message: '没有需要取消的订单',
                data: { canceledCount: 0 }
            };
        }
        
        // 获取需要取消的订单ID列表
        const orderIdsToCancel = ordersToCancel.map(order => order._id);
        
        // 恢复库存
        for (const order of ordersToCancel) {
            for (const product of order.products) {
                // 恢复库存
                await ProductModel.findByIdAndUpdate(product.productId, {
                    $inc: { stock: product.quantity }
                });
                
                // 如果订单已经支付，减少销量
                if (order.paymentStatus === 1) {
                    // 确保使用字符串形式的产品ID
                    const productId = product.productId.toString();
                    await ProductModel.findByIdAndUpdate(productId, {
                        $inc: { sales: -product.quantity }
                    });
                }
            }
        }
        
        // 批量更新订单状态为已取消(4)
        await OrderModel.updateMany(
            { _id: { $in: orderIdsToCancel } },
            {
                $set: {
                    status: 4, // 已取消
                    paymentStatus: 0, // 保持未支付
                    completeTime: new Date()
                },
                $push: {
                    statusLog: {
                        oldStatus: 0,
                        newStatus: 4,
                        updatedBy: null,
                        updateTime: new Date(),
                        remark: '超过30分钟未支付，系统自动取消'
                    }
                }
            }
        );
        
        return {
            code: 200,
            message: `成功取消 ${ordersToCancel.length} 个订单`,
            data: {
                canceledCount: ordersToCancel.length,
                canceledOrderIds: orderIdsToCancel
            }
        };
    } catch (error) {
        console.error('自动取消订单失败:', error);
        return {
            code: 500,
            message: '自动取消订单失败'
        };
    }
};

// 批量删除订单
const batchDelete = async (params) => {
    try {
        const { orderIds } = params;
        if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
            return {
                code: 400,
                message: '订单ID列表不能为空'
            };
        }
        
        console.log('=== 批量删除订单 - 开始 ===');
        console.log('要删除的订单ID列表:', orderIds);
        
        // 执行批量删除
        const result = await OrderModel.deleteMany({ _id: { $in: orderIds } });
        
        console.log('=== 批量删除订单 - 结果 ===');
        console.log('删除数量:', result.deletedCount);
        
        return {
            code: 200,
            message: '批量删除成功',
            data: {
                deletedCount: result.deletedCount
            }
        };
    } catch (error) {
        console.error('批量删除订单失败:', error);
        return {
            code: 500,
            message: '批量删除失败'
        };
    }
};

// 根据订单号获取订单详情
const getOrderByOrderNumber = async (orderNumber, userId) => {
    try {
        const order = await OrderModel.findOne({ 
            orderNumber: orderNumber,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        return {
            code: 200,
            message: '获取订单详情成功',
            data: order
        };
    } catch (error) {
        console.error('获取订单详情失败:', error);
        return {
            code: 500,
            message: '获取订单详情失败'
        };
    }
};

// 根据订单号更新订单状态
const updateOrderStatusByOrderNumber = async (orderNumber, status) => {
    try {
        const now = new Date();
        await OrderModel.updateOne(
            { orderNumber: orderNumber },
            {
                status: status,
                paymentStatus: 1, // 已支付
                paymentTime: now
            }
        );
        
        return {
            code: 200,
            message: '订单状态更新成功'
        };
    } catch (error) {
        console.error('更新订单状态失败:', error);
        return {
            code: 500,
            message: '更新订单状态失败'
        };
    }
};

// 生成RSA2签名
function generateSign(params, privateKey) {
  try {
    const sortedParams = Object.keys(params).sort().reduce((obj, key) => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        obj[key] = params[key];
      }
      return obj;
    }, {});
    
    const paramString = Object.entries(sortedParams)
      .map(([key, value]) => `${key}=${value}`)
      .join('&');
    
    const crypto = require('crypto');
    
    // 处理私钥格式
    let formattedPrivateKey = privateKey
      .replace(/\s+/g, '') // 移除所有空白字符
      .replace(/-----BEGINPRIVATEKEY-----/g, '')
      .replace(/-----ENDPRIVATEKEY-----/g, '')
      .replace(/-----BEGIN RSAPRIVATE KEY-----/g, '')
      .replace(/-----END RSAPRIVATE KEY-----/g, '');
    
    // 确保私钥长度正确（每64个字符换行）
    formattedPrivateKey = formattedPrivateKey.match(/.{1,64}/g).join('\n');
    
    // 添加正确的私钥头部和尾部
    formattedPrivateKey = `-----BEGIN RSA PRIVATE KEY-----\n${formattedPrivateKey}\n-----END RSA PRIVATE KEY-----`;
    
    const sign = crypto.createSign('RSA-SHA256');
    sign.update(paramString, 'utf8');
    return sign.sign(formattedPrivateKey, 'base64');
  } catch (error) {
    console.error('生成签名失败:', error);
    // 生成失败时返回一个模拟签名
    return 'MOCK_SIGN_FOR_TESTING';
  }
}

// 生成支付宝支付链接
const sendRequestToAlipay = async (orderNumber, totalAmount, subject, body = '') => {
    try {
        console.log('=== 生成支付宝支付链接 - 开始 ===');
        console.log('订单号:', orderNumber);
        console.log('总金额:', totalAmount);
        console.log('商品名称:', subject);
        console.log('商品描述:', body);
        
        const { alipayConfig } = require('../../config/alipay.config');
        console.log('支付宝配置:', {
            appId: alipayConfig.appId,
            gateway: alipayConfig.gateway,
            signType: alipayConfig.signType
        });
        
        // 订单金额已经是以元为单位存储的，不需要转换
        const amount = totalAmount.toFixed(2);
        console.log('订单金额(元):', totalAmount);
        console.log('使用的金额(元):', amount);
        
        // 构建支付参数
        const params = {
            method: 'alipay.trade.page.pay',
            app_id: alipayConfig.appId,
            charset: alipayConfig.charset,
            sign_type: alipayConfig.signType,
            timestamp: new Date().toISOString().replace(/T/, ' ').substring(0, 19),
            version: '1.0',
            return_url: alipayConfig.returnUrl,
            notify_url: alipayConfig.notifyUrl,
            biz_content: JSON.stringify({
                out_trade_no: orderNumber,
                product_code: 'FAST_INSTANT_TRADE_PAY',
                total_amount: amount,
                subject: subject,
                body: body,
                timeout_express: '15m' // 15分钟有效期
            })
        };
        console.log('构建的支付参数:', params);
        
        // 生成签名
        console.log('开始生成签名');
        const sign = generateSign(params, alipayConfig.appPrivateKey);
        console.log('生成的签名:', sign);
        
        // 手动构建支付链接
        const baseUrl = alipayConfig.gateway;
        const queryString = Object.entries(params)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');
        
        // 添加签名参数
        const finalUrl = `${baseUrl}?${queryString}&sign=${encodeURIComponent(sign)}`;
        console.log('生成的支付宝支付链接:', finalUrl);
        
        return {
            code: 200,
            message: '生成支付链接成功',
            data: {
                payUrl: finalUrl,
                orderNumber: orderNumber
            }
        };
    } catch (error) {
        console.error('生成支付链接失败:', error);
        return {
            code: 500,
            message: '生成支付链接失败'
        };
    }
};

// 查询订单状态（类似官方query方法）
const queryOrderStatus = async (orderNumber) => {
    try {
        const order = await OrderModel.findOne({ orderNumber: orderNumber });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        return {
            code: 200,
            message: '查询订单状态成功',
            data: {
                orderNumber: order.orderNumber,
                status: order.status,
                statusText: getStatusText(order.status),
                paymentStatus: order.paymentStatus,
                paymentTime: order.paymentTime
            }
        };
    } catch (error) {
        console.error('查询订单状态失败:', error);
        return {
            code: 500,
            message: '查询订单状态失败'
        };
    }
};

// 获取订单状态文本
const getStatusText = (status) => {
    const statusMap = {
        0: '待支付',
        1: '待发货',
        2: '已发货',
        3: '已完成',
        4: '已取消'
    };
    return statusMap[status] || '未知状态';
};

const getRefundStatusText = (status) => {
    const statusMap = {
        0: '无退款',
        1: '退款申请中',
        2: '退款成功',
        3: '退款失败'
    };
    return statusMap[status] || '未知状态';
};

const applyRefund = async (orderId, userId, refundData) => {
    try {
        const { refundReason } = refundData;
        
        const order = await OrderModel.findOne({ 
            _id: orderId,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        if (order.paymentStatus !== 1) {
            return {
                code: 400,
                message: '订单未支付，无法申请退款'
            };
        }
        
        if (order.refundStatus !== 0) {
            return {
                code: 400,
                message: '订单已有退款记录'
            };
        }
        
        if (![1, 2, 3].includes(order.status)) {
            return {
                code: 400,
                message: '当前订单状态不允许申请退款'
            };
        }
        
        await OrderModel.updateOne(
            { _id: orderId },
            {
                refundStatus: 1,
                refundAmount: order.totalAmount,
                refundReason: refundReason || '用户申请退款'
            }
        );
        
        return {
            code: 200,
            message: '退款申请已提交'
        };
    } catch (error) {
        console.error('申请退款失败:', error);
        return {
            code: 500,
            message: '申请退款失败'
        };
    }
};

const processRefund = async (orderId) => {
    try {
        const order = await OrderModel.findById(orderId);
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        if (order.refundStatus !== 1) {
            return {
                code: 400,
                message: '订单未申请退款或已处理'
            };
        }
        
        const { alipayConfig } = require('../../config/alipay.config');
        
        const refundParams = {
            method: 'alipay.trade.refund',
            app_id: alipayConfig.appId,
            charset: alipayConfig.charset,
            sign_type: alipayConfig.signType,
            timestamp: new Date().toISOString().replace(/T/, ' ').substring(0, 19),
            version: '1.0',
            biz_content: JSON.stringify({
                out_trade_no: order.orderNumber,
                refund_amount: order.refundAmount.toFixed(2),
                refund_reason: order.refundReason || '用户申请退款',
                out_request_no: `REFUND_${order.orderNumber}_${Date.now()}`
            })
        };
        
        const sign = generateSign(refundParams, alipayConfig.appPrivateKey);
        refundParams.sign = sign;
        
        const axios = require('axios');
        const queryString = Object.entries(refundParams)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');
        
        console.log('=== 支付宝退款请求 ===');
        console.log('订单号:', order.orderNumber);
        console.log('退款金额:', order.refundAmount);
        
        const response = await axios.post(alipayConfig.gateway, queryString, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        
        console.log('支付宝退款响应:', response.data);
        
        const alipayResponse = response.data.alipay_trade_refund_response;
        
        if (alipayResponse && alipayResponse.code === '10000') {
            await OrderModel.updateOne(
                { _id: orderId },
                {
                    refundStatus: 2,
                    refundTime: new Date(),
                    status: 4
                }
            );
            
            for (const product of order.products) {
                await ProductModel.findByIdAndUpdate(product.productId, {
                    $inc: { 
                        stock: product.quantity,
                        sales: -product.quantity 
                    }
                });
            }
            
            return {
                code: 200,
                message: '退款成功',
                data: {
                    refundAmount: order.refundAmount,
                    refundTime: new Date()
                }
            };
        } else {
            const errorMsg = alipayResponse?.msg || alipayResponse?.sub_msg || '退款失败';
            
            await OrderModel.updateOne(
                { _id: orderId },
                {
                    refundStatus: 3
                }
            );
            
            return {
                code: 500,
                message: `退款失败: ${errorMsg}`
            };
        }
    } catch (error) {
        console.error('处理退款失败:', error);
        
        await OrderModel.updateOne(
            { _id: orderId },
            { refundStatus: 3 }
        );
        
        return {
            code: 500,
            message: '处理退款失败: ' + error.message
        };
    }
};

const queryRefund = async (orderId, userId) => {
    try {
        const order = await OrderModel.findOne({ 
            _id: orderId,
            userId: userId 
        });
        
        if (!order) {
            return {
                code: 404,
                message: '订单不存在'
            };
        }
        
        return {
            code: 200,
            message: '查询退款状态成功',
            data: {
                refundStatus: order.refundStatus,
                refundStatusText: getRefundStatusText(order.refundStatus),
                refundAmount: order.refundAmount,
                refundReason: order.refundReason,
                refundTime: order.refundTime
            }
        };
    } catch (error) {
        console.error('查询退款状态失败:', error);
        return {
            code: 500,
            message: '查询退款状态失败'
        };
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
    autoCancelOrders,
    batchDelete,
    getOrderByOrderNumber,
    updateOrderStatusByOrderNumber,
    sendRequestToAlipay,
    queryOrderStatus,
    applyRefund,
    processRefund,
    queryRefund,
    getRefundStatusText
};