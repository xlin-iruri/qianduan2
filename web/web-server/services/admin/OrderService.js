const OrderModel = require("../../models/OrderModel");
const UserModel = require("../../models/UserModel");

// 订单状态流转规则：当前状态 -> 允许转换的状态
const statusFlowRules = {
    0: [1, 4], // 待支付 -> 已支付、已取消
    1: [2, 4], // 已支付 -> 已发货、已取消
    2: [3, 4], // 已发货 -> 已完成、已取消
    3: [],     // 已完成 -> 无
    4: []      // 已取消 -> 无
};

const OrderService = {
    // 获取订单列表
    getList: async (params) => {
        const id = params.id;
        const status = params.status;
        const userId = params.userId;
        const currentPage = params.currentPage || 1;
        const pageSize = params.pageSize || 10;
        const searchValue = params.searchValue;
        const refundStatus = params.refundStatus;
        const username = params.username;

        let query = {};

        console.log('OrderService.getList - 原始参数:', params);

        if (id) {
            query._id = id;
        }

        if (status !== undefined && status !== null && status !== '') {
            query.status = Number(status);
        }

        if (userId) {
            query.userId = userId;
        }

        if (refundStatus !== undefined && refundStatus !== null && refundStatus !== '') {
            query.refundStatus = Number(refundStatus);
        }

        if (searchValue && searchValue.trim() !== '') {
            const trimmedSearchValue = searchValue.trim();
            console.log('OrderService.getList - 执行搜索:', { trimmedSearchValue, originalSearchValue: searchValue });

            query.$or = [
                { orderNumber: { $regex: trimmedSearchValue, $options: 'i' } },
                { _id: trimmedSearchValue }
            ];

            console.log('OrderService.getList - 添加搜索条件后的查询:', query);
        } else {
            console.log('OrderService.getList - 未执行搜索，searchValue为空或空白:', { searchValue });
        }

        // 按用户名筛选：模糊匹配用户名 -> 得到一组 userId
        if (username && String(username).trim() !== '') {
            const kw = String(username).trim();
            const safeKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const matchedUsers = await UserModel.find(
                { username: { $regex: safeKw, $options: 'i' } },
                { _id: 1 }
            );
            const matchedIds = matchedUsers.map(u => u._id);
            if (matchedIds.length === 0) {
                return { total: 0, data: [] };
            }
            query.userId = { $in: matchedIds };
        }

        console.log('OrderService.getList - 构建的查询条件:', query);

        const skip = (currentPage - 1) * pageSize;
        const limit = Number(pageSize);

        const total = await OrderModel.countDocuments(query);

        const rawData = await OrderModel.find(query)
            .sort({ createTime: -1 })
            .skip(skip)
            .limit(limit)
            .populate('userId', 'username');

        // 附加 username 字段方便前端直接展示
        const data = rawData.map(order => {
            const obj = order.toObject();
            if (obj.userId && typeof obj.userId === 'object' && obj.userId.username) {
                obj.username = obj.userId.username;
                obj.userId = obj.userId._id;
            }
            return obj;
        });

        return {
            total,
            data
        };
    },

    // 更新订单状态
    updateStatus: async (params) => {
        const _id = params._id;
        const status = params.status;
        const updatedBy = params.updatedBy;
        const remark = params.remark || '';
        
        // 转换为数字类型
        const newStatus = Number(status);
        
        // 获取当前订单
        const order = await OrderModel.findById(_id);
        if (!order) {
            throw new Error('订单不存在');
        }
        
        const currentStatus = order.status;
        
        // 检查状态流转规则
        if (!statusFlowRules[currentStatus] || statusFlowRules[currentStatus].indexOf(newStatus) === -1) {
            throw new Error('状态流转不允许：从 ' + currentStatus + ' 到 ' + newStatus);
        }
        
        const updateData = {
            status: newStatus
        };
        
        // 根据状态更新相应的时间
        const now = new Date();
        if (newStatus === 1) {
            updateData.paymentTime = now;
            updateData.paymentStatus = 1; // 支付状态设为已支付
        } else if (newStatus === 2) {
            updateData.shippingTime = now;
        } else if (newStatus === 3) {
            updateData.completeTime = now;
        }
        
        // 添加状态变更日志
        const statusLogEntry = {
            oldStatus: currentStatus,
            newStatus: newStatus,
            updatedBy: updatedBy || null,
            updateTime: now,
            remark: remark
        };
        
        // 保存状态更新和日志
        await OrderModel.updateOne(
            { _id: _id },
            {
                $set: updateData,
                $push: { statusLog: statusLogEntry }
            }
        );
        
        return { success: true, message: '状态更新成功' };
    },

    // 创建订单（供后台测试或特殊情况使用）
    add: async (orderData) => {
        // 生成订单号
        const orderNumber = 'ORD' + Date.now() + Math.floor(Math.random() * 1000);
        
        // 创建订单对象
        const orderObj = Object.assign({}, orderData, {
            orderNumber: orderNumber,
            createTime: new Date(),
            status: orderData.status || 0,
            paymentStatus: orderData.paymentStatus || 0
        });
        
        return OrderModel.create(orderObj);
    },

    // 删除订单（仅管理员可用，用于删除测试订单等）
    delList: async (params) => {
        const _id = params._id;
        return OrderModel.deleteOne({ _id: _id });
    },

    // 更新订单信息
    updateOrder: async (params) => {
        const _id = params._id;
        // 移除_id，只更新其他字段
        const updateData = {};
        for (const key in params) {
            if (key !== '_id') {
                updateData[key] = params[key];
            }
        }
        
        return OrderModel.updateOne(
            { _id: _id },
            updateData
        );
    },

    // 自动取消超过30分钟未支付的订单
    autoCancelOrders: async () => {
        try {
            const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
            
            // 查找超过30分钟未支付的订单
            const ordersToCancel = await OrderModel.find({
                status: 0, // 待支付
                createTime: { $lt: thirtyMinutesAgo }, // 创建时间超过30分钟
                paymentStatus: 0 // 未支付
            });
            
            if (ordersToCancel.length > 0) {
                console.log('发现 ' + ordersToCancel.length + ' 个超过30分钟未支付的订单，开始自动取消');
                
                // 批量更新订单状态
                const result = await OrderModel.updateMany(
                    {
                        _id: { $in: ordersToCancel.map(function(order) { return order._id; }) }
                    },
                    {
                        status: 4, // 已取消
                        paymentStatus: 0, // 保持未支付
                        updatedAt: new Date()
                    }
                );
                
                console.log('成功自动取消 ' + result.nModified + ' 个订单');
                return result;
            }
        } catch (error) {
            console.error('自动取消订单失败:', error);
            throw error;
        }
    },
    
    // 获取订单状态统计
    getStatusStats: async () => {
        try {
            // 使用聚合查询获取各状态订单数量
            const stats = await OrderModel.aggregate([
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                },
                {
                    $project: {
                        status: '$_id',
                        count: 1,
                        _id: 0
                    }
                }
            ]);
            
            // 将结果转换为前端需要的格式
            const statusMapping = {
                0: '待支付',
                1: '待发货',
                2: '待收货',
                3: '已完成',
                4: '已取消'
            };
            
            const formattedStats = [];
            for (let i = 0; i < stats.length; i++) {
                const stat = stats[i];
                formattedStats.push({
                    status: stat.status,
                    statusName: statusMapping[stat.status],
                    count: stat.count
                });
            }
            
            return formattedStats;
        } catch (error) {
            console.error('获取订单状态统计失败:', error);
            throw error;
        }
    },
    
    // 获取状态更新日志
    getStatusLog: async (params) => {
        try {
            const orderId = params.orderId;
            const currentPage = params.currentPage || 1;
            const pageSize = params.pageSize || 10;
            
            // 构建查询条件
            const query = {};
            if (orderId) {
                query._id = orderId;
            }
            
            // 计算分页参数
            const skip = (currentPage - 1) * pageSize;
            
            // 获取状态更新日志
            const logs = await OrderModel.find(query)
                .select('orderNumber status statusLog')
                .populate('userId', 'username')
                .sort({ 'statusLog.updateTime': -1 })
                .skip(skip)
                .limit(pageSize);
            
            // 统计总条数
            const total = await OrderModel.countDocuments(query);
            
            // 格式化日志数据
            const formattedLogs = [];
            for (let i = 0; i < logs.length; i++) {
                const order = logs[i];
                if (order.statusLog && order.statusLog.length > 0) {
                    for (let j = 0; j < order.statusLog.length; j++) {
                        const log = order.statusLog[j];
                        formattedLogs.push({
                            orderId: order._id,
                            orderNumber: order.orderNumber,
                            userId: order.userId ? order.userId._id : null,
                            username: order.userId ? order.userId.username : '未知用户',
                            oldStatus: log.oldStatus,
                            newStatus: log.newStatus,
                            updateTime: log.updateTime,
                            remark: log.remark
                        });
                    }
                }
            }
            
            return {
                total: total,
                logs: formattedLogs.slice(0, pageSize), // 确保只返回当前页的日志
                currentPage: Number(currentPage),
                pageSize: Number(pageSize)
            };
        } catch (error) {
            console.error('获取状态更新日志失败:', error);
            throw error;
        }
    },
    
    // 批量更新订单状态
    batchUpdateStatus: async (params) => {
        try {
            const orderIds = params.orderIds;
            const status = params.status;
            const remark = params.remark || '';
            const oldStatus = params.oldStatus;
            
            const newStatus = Number(status);
            const now = new Date();
            
            // 构建查询条件
            let query = {};
            
            // 如果提供了orderIds，则根据orderIds筛选
            if (Array.isArray(orderIds) && orderIds.length > 0) {
                query._id = { $in: orderIds };
            }
            
            // 如果提供了oldStatus，则根据oldStatus筛选
            if (oldStatus !== undefined && oldStatus !== null && oldStatus !== '') {
                query.status = Number(oldStatus);
            }
            
            // 验证订单号是否有效
            const orders = await OrderModel.find(query);
            
            if (orders.length === 0) {
                throw new Error('没有找到符合条件的订单');
            }
            
            // 检查每个订单的状态流转是否合法
            for (let i = 0; i < orders.length; i++) {
                const order = orders[i];
                if (!statusFlowRules[order.status] || statusFlowRules[order.status].indexOf(newStatus) === -1) {
                    throw new Error('订单 ' + order.orderNumber + ' 状态流转不允许：从 ' + order.status + ' 到 ' + newStatus);
                }
            }
            
            // 构建更新数据
            // 注意：在$push操作中不能直接使用$status字段引用，需要使用其他方式
            // 我们已经从前端获取了oldStatus，所以直接使用它
            const updateData = {
                $set: {
                    status: newStatus,
                    updatedAt: now
                },
                $push: {
                    statusLog: {
                        oldStatus: Number(oldStatus), // 使用前端传递的oldStatus
                        newStatus: newStatus,
                        updateTime: now,
                        remark: remark
                    }
                }
            };
            
            // 根据状态更新相应时间
            if (newStatus === 1 || newStatus === 2) {
                updateData.$set.shippingTime = now;
            } else if (newStatus === 3) {
                updateData.$set.completeTime = now;
            }
            
            // 批量更新订单状态
            const result = await OrderModel.updateMany(
                query,
                updateData
            );
            
            return {
                matchedCount: result.matchedCount,
                modifiedCount: result.modifiedCount
            };
        } catch (error) {
            console.error('批量更新订单状态失败:', error);
            throw error;
        }
    },
    
    // 批量删除订单
    batchDelete: async (params) => {
        try {
            const orderIds = params.orderIds;
            
            if (!Array.isArray(orderIds) || orderIds.length === 0) {
                throw new Error('订单ID列表不能为空');
            }
            
            console.log('=== 批量删除订单 - 开始 ===');
            console.log('要删除的订单ID列表:', orderIds);
            
            const result = await OrderModel.deleteMany({ _id: { $in: orderIds } });
            
            console.log('=== 批量删除订单 - 结果 ===');
            console.log('删除数量:', result.deletedCount);
            
            return {
                deletedCount: result.deletedCount
            };
        } catch (error) {
            console.error('批量删除订单失败:', error);
            throw error;
        }
    },
    
    getRefundList: async (params) => {
        try {
            const currentPage = params.currentPage || 1;
            const pageSize = params.pageSize || 10;
            const refundStatus = params.refundStatus;
            
            const query = { refundStatus: { $ne: 0 } };
            
            if (refundStatus !== null && refundStatus !== undefined) {
                query.refundStatus = refundStatus;
            }
            
            const skip = (currentPage - 1) * pageSize;
            
            const total = await OrderModel.countDocuments(query);
            
            const data = await OrderModel.find(query)
                .sort({ createTime: -1 })
                .skip(skip)
                .limit(pageSize);
            
            return {
                total,
                data
            };
        } catch (error) {
            console.error('获取退款列表失败:', error);
            throw error;
        }
    }
};

module.exports = OrderService;