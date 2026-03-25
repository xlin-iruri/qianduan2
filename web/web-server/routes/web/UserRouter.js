// 用户数据接口[前端网站]
var express = require('express');
const UserController = require('../../controllers/web/UserController');
const multer = require('multer');
const path = require('path');
var UserRouter = express.Router();

// 配置multer文件上传
const upload = multer({ dest: 'public/avataruploads/' });// 数据存在服务器,地址存在数据库

// 登录接口
UserRouter.post("/webapi/user/login", UserController.login)
// 注册接口
UserRouter.post("/webapi/user/register", UserController.register)
// 更新用户信息
UserRouter.post("/webapi/user/updateUserInfo", UserController.updateUserInfo)
// 收货地址相关接口
UserRouter.post("/webapi/user/addAddress", UserController.addAddress)
UserRouter.post("/webapi/user/updateAddress", UserController.updateAddress)
UserRouter.post("/webapi/user/deleteAddress", UserController.deleteAddress)
UserRouter.post("/webapi/user/setDefaultAddress", UserController.setDefaultAddress)
// 头像上传和更新用户信息接口
UserRouter.post("/webapi/user/upload", upload.single('file'), UserController.upload)
// 获取用户信息接口（从用户表直接获取）
UserRouter.post("/webapi/user/getUserInfo", UserController.getUserInfo)
// 验证码相关接口
UserRouter.post("/webapi/user/sendEmailCode", UserController.sendEmailCode)
UserRouter.post("/webapi/user/sendSmsCode", UserController.sendSmsCode)
UserRouter.post("/webapi/user/verifyEmailCode", UserController.verifyEmailCode)
UserRouter.post("/webapi/user/verifySmsCode", UserController.verifySmsCode)
// 忘记密码接口
UserRouter.post("/webapi/user/forgotPassword", UserController.forgotPassword)

module.exports = UserRouter