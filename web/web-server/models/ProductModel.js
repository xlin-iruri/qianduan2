// 产品表
const mongoose  = require("mongoose")
const Schema = mongoose.Schema
// product模型===>products集合

const ProductType = {
    title:String,
    introduction:String,// 简介
    detail:String,// 详情
    cover:String ,//封面
    category:String, // 分类
    price:Number, // 价格
    originalPrice:Number, // 原价
    sales:{type:Number, default:0}, // 销量，默认0
    stock:{type:Number, default:0, min:0}, // 库存，默认0，最小值0
    rating:Number, // 评分
    ratingCount:Number, // 评价数量
    tags:[String], // 标签
    editTime:Date, // 编辑时间
    createTime:Date // 创建时间
}
// 创建数据库模型
const ProductModel = mongoose.model("product",new Schema(ProductType))

module.exports = ProductModel