const OrderService = require("../../services/admin/OrderService");
const JWT = require("../../util/JWT");
const LogisticsService = require("../../services/web/LogisticsService");

const OrderController = {
    // 获取订单列表
    getList: async (req, res) => {
        try {
            const { id, status, userId, role, currentPage = 1, pageSize = 10, searchValue, refundStatus, username } = req.query;
            
            const parsedCurrentPage = parseInt(currentPage) || 1;
            const parsedPageSize = parseInt(pageSize) || 10;
            
            let parsedStatus = null;
            if (status !== undefined && status !== null && status !== '') {
                parsedStatus = parseInt(status);
            }
            
            let parsedRefundStatus = null;
            if (refundStatus !== undefined && refundStatus !== null && refundStatus !== '') {
                parsedRefundStatus = parseInt(refundStatus);
            }
            
            const parsedSearchValue = searchValue || '';
            
            // 如果是编辑角色(role=2)，只能查看自己的订单
        let queryUserId = userId;
        if (role === '2') {
            // 如果是编辑角色，使用token中的用户ID
            // 从token中获取用户ID，而不是从请求参数中获取
            const token = req.headers['authorization']?.split(' ')[1];
            if (token) {
                const payload = JWT.verify(token);
                if (payload && payload._id) {
                    queryUserId = payload._id;
                } else {
                    // 如果token无效，无法获取订单
                    res.send({
                        ActionType: "OK",
                        data: [],
                        total: 0
                    });
                    return;
                }
            } else {
                // 如果没有提供token，无法获取订单
                res.send({
                    ActionType: "OK",
                    data: [],
                    total: 0
                });
                return;
            }
        }
            
            console.log('OrderController.getList - 原始请求参数:', req.query);
            console.log('OrderController.getList - 处理后的搜索参数:', { 
                searchValue: parsedSearchValue, 
                status: parsedStatus, 
                refundStatus: parsedRefundStatus,
                userId: queryUserId,
                currentPage: parsedCurrentPage,
                pageSize: parsedPageSize
            });
        
        const result = await OrderService.getList({
            id,
            status: parsedStatus,
            refundStatus: parsedRefundStatus,
            userId: queryUserId,
            currentPage: parsedCurrentPage,
            pageSize: parsedPageSize,
            searchValue: parsedSearchValue,
            username: username || ''
        });
        
        console.log('OrderController.getList - 查询结果:', { total: result.total, dataLength: result.data.length });
        
        res.send({
            ActionType: "OK",
            data: result.data,
            total: result.total
        });
        } catch (error) {
            console.error('OrderController.getList - 错误:', error);
            res.send({
                ActionType: "OK",
                data: [],
                total: 0,
                error: error.message
            });
        }
    },

    // 更新订单状态
    updateStatus: async (req, res) => {
        try {
            const { _id, status } = req.body;
            
            await OrderService.updateStatus({ _id, status });
            
            res.send({
                ActionType: "OK"
            });
        } catch (error) {
            console.error('更新订单状态失败:', error);
            res.send({
                ActionType: "FAILED",
                message: error.message || '更新订单状态失败'
            });
        }
    },

    // 创建订单（供后台测试或特殊情况使用）
    add: async (req, res) => {
        const orderData = req.body;
        
        await OrderService.add(orderData);
        
        res.send({
            ActionType: "OK"
        });
    },

    // 删除订单
    delList: async (req, res) => {
        const { id } = req.params;
        
        await OrderService.delList({ _id: id });
        
        res.send({
            ActionType: "OK"
        });
    },

    // 更新订单信息
    updateOrder: async (req, res) => {
        const { _id, ...updateData } = req.body;
        
        await OrderService.updateOrder({ _id, ...updateData });
        
        res.send({
            ActionType: "OK"
        });
    },
    
    // 获取订单状态统计
    getStatusStats: async (req, res) => {
        try {
            const stats = await OrderService.getStatusStats();
            
            res.send({
                ActionType: "OK",
                data: stats
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    // 获取状态更新日志
    getStatusLog: async (req, res) => {
        try {
            const { orderId, currentPage = 1, pageSize = 10 } = req.query;
            
            const result = await OrderService.getStatusLog({
                orderId,
                currentPage: parseInt(currentPage) || 1,
                pageSize: parseInt(pageSize) || 10
            });
            
            res.send({
                ActionType: "OK",
                data: result.logs,
                total: result.total,
                currentPage: result.currentPage,
                pageSize: result.pageSize
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    // 批量更新订单状态
    batchUpdateStatus: async (req, res) => {
        try {
            const { orderIds, status, remark = '', oldStatus } = req.body;
            
            const result = await OrderService.batchUpdateStatus({
                orderIds,
                status,
                remark,
                oldStatus
            });
            
            res.send({
                ActionType: "OK",
                message: `成功更新 ${result.modifiedCount} 个订单`,
                data: result
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    // 批量删除订单
    batchDelete: async (req, res) => {
        try {
            const { orderIds } = req.body;
            
            const result = await OrderService.batchDelete({
                orderIds
            });
            
            res.send({
                ActionType: "OK",
                message: `成功删除 ${result.deletedCount} 个订单`,
                data: result
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    getRefundList: async (req, res) => {
        try {
            const { currentPage = 1, pageSize = 10, refundStatus } = req.query;
            
            const result = await OrderService.getRefundList({
                currentPage: parseInt(currentPage) || 1,
                pageSize: parseInt(pageSize) || 10,
                refundStatus: refundStatus ? parseInt(refundStatus) : null
            });
            
            res.send({
                ActionType: "OK",
                data: result.data,
                total: result.total
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    processRefund: async (req, res) => {
        try {
            const { orderId, action } = req.body;
            
            if (action === 'approve') {
                const WebOrderService = require('../../services/web/OrderService');
                const result = await WebOrderService.processRefund(orderId);
                
                if (result.code === 200) {
                    res.send({
                        ActionType: "OK",
                        message: result.message,
                        data: result.data
                    });
                } else {
                    res.send({
                        ActionType: "FAILED",
                        message: result.message
                    });
                }
            } else if (action === 'reject') {
                const OrderModel = require('../../models/OrderModel');
                await OrderModel.updateOne(
                    { _id: orderId },
                    { refundStatus: 3 }
                );
                
                res.send({
                    ActionType: "OK",
                    message: '退款申请已拒绝'
                });
            } else {
                res.send({
                    ActionType: "FAILED",
                    message: '无效的操作'
                });
            }
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    shipOrder: async (req, res) => {
        try {
            const { orderId, companyCode, trackingNumber } = req.body;
            
            if (!orderId || !companyCode || !trackingNumber) {
                return res.send({
                    ActionType: "FAILED",
                    message: '缺少必要参数'
                });
            }
            
            const result = await LogisticsService.shipOrder(orderId, {
                companyCode,
                trackingNumber
            });
            
            if (result.code === 200) {
                res.send({
                    ActionType: "OK",
                    message: result.message,
                    data: result.data
                });
            } else {
                res.send({
                    ActionType: "FAILED",
                    message: result.message
                });
            }
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    getLogisticsCompanies: async (req, res) => {
        try {
            const result = LogisticsService.getLogisticsCompanies();
            
            res.send({
                ActionType: "OK",
                data: result.data
            });
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    },
    
    updateLogistics: async (req, res) => {
        try {
            const { orderId, companyCode, trackingNumber } = req.body;
            
            if (!orderId || !companyCode || !trackingNumber) {
                return res.send({
                    ActionType: "FAILED",
                    message: '缺少必要参数'
                });
            }
            
            const result = await LogisticsService.updateLogistics(orderId, {
                companyCode,
                trackingNumber
            });
            
            if (result.code === 200) {
                res.send({
                    ActionType: "OK",
                    message: result.message,
                    data: result.data
                });
            } else {
                res.send({
                    ActionType: "FAILED",
                    message: result.message
                });
            }
        } catch (error) {
            res.status(500).send({
                ActionType: "FAILED",
                message: error.message
            });
        }
    }
};

module.exports = OrderController;