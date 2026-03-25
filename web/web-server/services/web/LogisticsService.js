const crypto = require('crypto');
const axios = require('axios');
const OrderModel = require('../../models/OrderModel');
const { logisticsConfig, getCompanyName } = require('../../config/logistics.config');

const queryLogistics = async (orderId, userId) => {
    try {
        const order = await OrderModel.findOne({ _id: orderId, userId });
        
        if (!order) {
            return { code: 404, message: '订单不存在' };
        }
        
        if (!order.logistics || !order.logistics.trackingNumber) {
            return { code: 400, message: '该订单暂无物流信息' };
        }
        
        const { trackingNumber, companyCode } = order.logistics;
        
        const traces = await queryFromKdniao(companyCode, trackingNumber);
        
        if (traces && traces.length > 0) {
            await OrderModel.updateOne(
                { _id: orderId },
                {
                    'logistics.traces': traces,
                    'logistics.lastUpdate': new Date(),
                    'logistics.isSigned': checkIfSigned(traces)
                }
            );
        }
        
        return {
            code: 200,
            message: '查询成功',
            data: {
                company: order.logistics.company,
                companyCode: order.logistics.companyCode,
                trackingNumber: order.logistics.trackingNumber,
                shippingTime: order.logistics.shippingTime,
                traces: traces || order.logistics.traces || [],
                isSigned: order.logistics.isSigned
            }
        };
    } catch (error) {
        console.error('查询物流失败:', error);
        return { code: 500, message: '查询物流失败' };
    }
};

const queryFromKdniao = async (shipperCode, logisticCode) => {
    try {
        const { appId, appKey, baseUrl, requestType } = logisticsConfig.kdniao;
        
        const requestData = JSON.stringify({
            ShipperCode: shipperCode,
            LogisticCode: logisticCode
        });
        
        const dataSign = generateKdniaoSign(requestData, appKey);
        
        const params = new URLSearchParams({
            RequestData: requestData,
            EBusinessID: appId,
            RequestType: requestType,
            DataSign: dataSign,
            DataType: '2'
        });
        
        const response = await axios.post(baseUrl, params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        
        console.log('快递鸟响应:', response.data);
        
        if (response.data.Success) {
            return formatKdniaoTraces(response.data.Traces || []);
        } else {
            console.error('快递鸟查询失败:', response.data.Reason);
            return null;
        }
    } catch (error) {
        console.error('快递鸟API调用失败:', error.message);
        return null;
    }
};

const generateKdniaoSign = (requestData, appKey) => {
    const signStr = requestData + appKey;
    const md5 = crypto.createHash('md5');
    md5.update(signStr, 'utf8');
    return Buffer.from(md5.digest('base64')).toString('base64');
};

const formatKdniaoTraces = (traces) => {
    return traces.map(trace => ({
        time: new Date(trace.AcceptTime),
        status: trace.AcceptStation,
        location: ''
    })).sort((a, b) => b.time - a.time);
};

const checkIfSigned = (traces) => {
    if (!traces || traces.length === 0) return false;
    const latestStatus = traces[0].status;
    return latestStatus.includes('签收') || latestStatus.includes('已签收');
};

const shipOrder = async (orderId, shipData) => {
    try {
        const { companyCode, trackingNumber } = shipData;
        
        const order = await OrderModel.findById(orderId);
        
        if (!order) {
            return { code: 404, message: '订单不存在' };
        }
        
        if (order.status !== 1) {
            return { code: 400, message: '订单状态不允许发货' };
        }
        
        const companyName = getCompanyName(companyCode);
        
        await OrderModel.updateOne(
            { _id: orderId },
            {
                status: 2,
                shippingTime: new Date(),
                'logistics.company': companyName,
                'logistics.companyCode': companyCode,
                'logistics.trackingNumber': trackingNumber,
                'logistics.shippingTime': new Date(),
                'logistics.traces': [],
                'logistics.lastUpdate': new Date(),
                'logistics.isSigned': false,
                $push: {
                    statusLog: {
                        oldStatus: 1,
                        newStatus: 2,
                        updateTime: new Date(),
                        remark: `已发货，物流公司：${companyName}，运单号：${trackingNumber}`
                    }
                }
            }
        );
        
        return {
            code: 200,
            message: '发货成功',
            data: {
                company: companyName,
                trackingNumber
            }
        };
    } catch (error) {
        console.error('发货失败:', error);
        return { code: 500, message: '发货失败' };
    }
};

const getLogisticsCompanies = () => {
    return {
        code: 200,
        message: '获取成功',
        data: logisticsConfig.companies
    };
};

const updateLogistics = async (orderId, shipData) => {
    try {
        const { companyCode, trackingNumber } = shipData;
        
        const order = await OrderModel.findById(orderId);
        
        if (!order) {
            return { code: 404, message: '订单不存在' };
        }
        
        if (order.status < 2) {
            return { code: 400, message: '订单尚未发货，无法修改物流信息' };
        }
        
        if (order.status === 4) {
            return { code: 400, message: '订单已取消，无法修改物流信息' };
        }
        
        const companyName = getCompanyName(companyCode);
        
        await OrderModel.updateOne(
            { _id: orderId },
            {
                'logistics.company': companyName,
                'logistics.companyCode': companyCode,
                'logistics.trackingNumber': trackingNumber,
                'logistics.lastUpdate': new Date()
            }
        );
        
        return {
            code: 200,
            message: '物流信息修改成功',
            data: {
                company: companyName,
                trackingNumber
            }
        };
    } catch (error) {
        console.error('修改物流信息失败:', error);
        return { code: 500, message: '修改物流信息失败' };
    }
};

const getMockTraces = (shippingTime, orderStatus, completeTime) => {
    console.log('=== getMockTraces 调试 ===');
    console.log('shippingTime:', shippingTime);
    console.log('orderStatus:', orderStatus);
    console.log('completeTime:', completeTime);
    
    const shippedAt = shippingTime ? new Date(shippingTime) : null;
    const completedAt = completeTime ? new Date(completeTime) : null;
    
    console.log('shippedAt:', shippedAt);
    console.log('completedAt:', completedAt);
    
    let traces = [];
    
    if (!shippedAt) {
        return traces;
    }
    
    if (orderStatus === 3 && completedAt) {
        const totalDuration = completedAt.getTime() - shippedAt.getTime();
        const step = Math.floor(totalDuration / 7);
        
        console.log('totalDuration:', totalDuration, 'ms');
        console.log('step:', step, 'ms');
        
        traces.push({
            time: completedAt,
            status: '快件已签收，签收人：本人签收',
            location: '已签收'
        });
        
        traces.push({
            time: new Date(completedAt.getTime() - step),
            status: '快件正在派送中，派送员：张三，电话：138****1234',
            location: '派送中'
        });
        
        traces.push({
            time: new Date(completedAt.getTime() - step * 2),
            status: '快件已到达【目的地营业点】，准备派送',
            location: '目的地营业点'
        });
        
        traces.push({
            time: new Date(completedAt.getTime() - step * 3),
            status: '快件已到达【目的地转运中心】',
            location: '目的地转运中心'
        });
        
        traces.push({
            time: new Date(shippedAt.getTime() + step * 3),
            status: '快件运输中',
            location: '运输途中'
        });
        
        traces.push({
            time: new Date(shippedAt.getTime() + step * 2),
            status: '快件已到达【发货地转运中心】',
            location: '发货地转运中心'
        });
        
        traces.push({
            time: new Date(shippedAt.getTime() + step),
            status: '快件已揽收，正在发往【转运中心】',
            location: '发货地营业点'
        });
        
        traces.push({
            time: shippedAt,
            status: '商家已发货，等待快递员揽收',
            location: '发货地'
        });
    } else if (orderStatus === 2) {
        const now = new Date();
        
        traces.push({
            time: shippedAt,
            status: '商家已发货，等待快递员揽收',
            location: '发货地'
        });
        
        const step = 30 * 60 * 1000;
        const pickupTime = new Date(shippedAt.getTime() + step);
        if (pickupTime <= now) {
            traces.push({
                time: pickupTime,
                status: '快件已揽收，正在发往【转运中心】',
                location: '发货地营业点'
            });
        }
        
        const transferTime = new Date(shippedAt.getTime() + step * 2);
        if (transferTime <= now) {
            traces.push({
                time: transferTime,
                status: '快件已到达【转运中心】',
                location: '转运中心'
            });
        }
        
        const transitTime = new Date(shippedAt.getTime() + step * 3);
        if (transitTime <= now) {
            traces.push({
                time: transitTime,
                status: '快件运输中，请耐心等待',
                location: '运输途中'
            });
        }
        
        traces.reverse();
    } else {
        traces.push({
            time: shippedAt,
            status: '商家已发货，等待快递员揽收',
            location: '发货地'
        });
    }
    
    return traces;
};

const queryLogisticsMock = async (orderId, userId) => {
    try {
        const order = await OrderModel.findOne({ _id: orderId, userId });
        
        console.log('=== queryLogisticsMock 订单数据 ===');
        console.log('order.status:', order.status);
        console.log('order.shippingTime:', order.shippingTime);
        console.log('order.completeTime:', order.completeTime);
        console.log('order.logistics:', order.logistics);
        
        if (!order) {
            return { code: 404, message: '订单不存在' };
        }
        
        if (!order.logistics || !order.logistics.trackingNumber) {
            return { code: 400, message: '该订单暂无物流信息' };
        }
        
        const shippingTime = order.logistics.shippingTime || order.shippingTime;
        const completeTime = order.completeTime;
        
        console.log('使用的 shippingTime:', shippingTime);
        console.log('使用的 completeTime:', completeTime);
        
        const mockTraces = getMockTraces(
            shippingTime, 
            order.status,
            completeTime
        );
        const isSigned = order.status === 3;
        
        return {
            code: 200,
            message: '查询成功',
            data: {
                company: order.logistics.company,
                companyCode: order.logistics.companyCode,
                trackingNumber: order.logistics.trackingNumber,
                shippingTime: shippingTime,
                traces: mockTraces,
                isSigned: isSigned
            }
        };
    } catch (error) {
        console.error('查询物流失败:', error);
        return { code: 500, message: '查询物流失败' };
    }
};

module.exports = {
    queryLogistics,
    queryLogisticsMock,
    shipOrder,
    getLogisticsCompanies,
    updateLogistics
};
