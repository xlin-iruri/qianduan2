// 用户表
const mongoose  = require("mongoose")
const Schema = mongoose.Schema
// user模型===>users集合

const UserType = {
    username:String,// 用户名
    password:String,// 密码
    role:{type:Number, default:2}, // 0[超级管理员], 1[管理员], 2[普通用户]
    gender:Number, // 0[保密], 1[男], 2[女]
    introduction:String, // 个人简介
    avatar:String, // 头像URL
    addresses:Array, // 收货地址
    createdAt:{
        type:Date,
        default:Date.now
    },
    updatedAt:{
        type:Date,
        default:Date.now
    }
}
// 创建数据库模型
const UserModel = mongoose.model("user",new Schema(UserType))

module.exports = UserModel