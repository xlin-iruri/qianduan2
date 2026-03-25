// 订单表
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const OrderType = {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    orderNumber: String,
    products: [{
        productId: mongoose.Schema.Types.ObjectId,
        name: String,
        price: Number,
        quantity: Number,
        image: String
    }],
    totalAmount: Number,
    status: Number,
    address: {
        recipient: String,
        phone: String,
        province: String,
        city: String,
        district: String,
        detail: String
    },
    paymentMethod: Number,
    paymentStatus: Number,
    createTime: Date,
    paymentTime: Date,
    shippingTime: Date,
    completeTime: Date,
    remark: String,
    refundStatus: { type: Number, default: 0 },
    refundAmount: Number,
    refundReason: String,
    refundTime: Date,
    alipayTradeNo: String,
    logistics: {
        company: String,
        companyCode: String,
        trackingNumber: String,
        shippingTime: Date,
        traces: [{
            time: Date,
            status: String,
            location: String
        }],
        lastUpdate: Date,
        isSigned: { type: Boolean, default: false }
    },
    statusLog: [{
        oldStatus: Number,
        newStatus: Number,
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        updateTime: Date,
        remark: String
    }]
};

// 创建数据库模型
const OrderModel = mongoose.model("order", new Schema(OrderType));

module.exports = OrderModel;