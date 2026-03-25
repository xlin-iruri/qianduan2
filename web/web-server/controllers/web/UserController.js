// 用户登录注册控制器[前端网站]
const UserService = require("../../services/web/UserService")
const JWT = require("../../util/JWT")
const UserModel = require("../../models/UserModel")

const UserController = {
    // 登录接口
    login: async (req, res) => {
        var result = await UserService.login(req.body)

        if (result.length === 0) {
            res.send({
                code: "-1",
                error: "用户名密码不匹配"
            })
        } else {
            // 生成token
            const token = JWT.generate({
                _id: result[0]._id,
                username: result[0].username
            }, "7d")
            res.header("Authorization", `Bearer ${token}`)
            res.send({
                ActionType: "OK",
                data: {
                    username: result[0].username,
                    gender: result[0].gender ? result[0].gender : 0,
                    introduction: result[0].introduction ? result[0].introduction : '',
                    avatar: result[0].avatar ? result[0].avatar : '',
                    role: result[0].role ? result[0].role : 0,
                    // 绑定信息
                    phone: result[0].phone ? result[0].phone : '',
                    email: result[0].email ? result[0].email : '',
                    phoneVerified: result[0].phoneVerified ? result[0].phoneVerified : false,
                    emailVerified: result[0].emailVerified ? result[0].emailVerified : false,
                    // 收货地址
                    addresses: result[0].addresses ? result[0].addresses : [],
                    // 直接在响应数据中返回token
                    token: token
                }
            })
        }
    },

    // 注册接口
    register: async (req, res) => {
        // 检查用户名是否已存在
        const checkResult = await UserService.checkUsername(req.body.username)
        if (checkResult.length > 0) {
            res.send({
                code: "-1",
                error: "用户名已存在"
            })
            return
        }

        // 创建新用户
        const result = await UserService.register(req.body)
        res.send({
            ActionType: "OK",
            data: {
                username: result.username
            }
        })
    },

    // 更新用户信息接口
    updateUserInfo: async (req, res) => {
        try {
            console.log('=== updateUserInfo 请求开始 ===')
            
            // 打印所有请求头
            console.log('所有请求头:', req.headers)
            
            // 单独打印Authorization头的所有可能形式
            console.log('authorization头:', req.headers["authorization"])
            console.log('Authorization头:', req.headers["Authorization"])
            console.log('AUTHORIZATION头:', req.headers["AUTHORIZATION"])
            
            // 尝试获取token的不同方法
            let token = null
            
            // 方法1: 从authorization头获取
            if (req.headers["authorization"]) {
                if (req.headers["authorization"].startsWith("Bearer ")) {
                    token = req.headers["authorization"].substring(7)
                } else {
                    token = req.headers["authorization"]
                }
            }
            
            // 方法2: 如果方法1失败，尝试从Authorization头获取
            if (!token && req.headers["Authorization"]) {
                if (req.headers["Authorization"].startsWith("Bearer ")) {
                    token = req.headers["Authorization"].substring(7)
                } else {
                    token = req.headers["Authorization"]
                }
            }
            
            console.log('最终提取的token:', token)
            
            if (!token) {
                console.log('未找到token')
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }

            const payload = JWT.verify(token)
            console.log('JWT验证结果:', payload)
            
            if (!payload) {
                console.log('token无效')
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }

            const { username, gender, introduction, avatar } = req.body
            await UserService.updateUserInfo({
                _id: payload._id,
                username,
                gender,
                introduction,
                avatar
            })

            // 重新生成token
            const newToken = JWT.generate({
                _id: payload._id,
                username: username
            }, "7d")
            res.header("Authorization", `Bearer ${newToken}`)

            // 获取更新后的用户信息，包含所有字段
            const updatedUser = await UserModel.findById(payload._id)
            
            res.send({
                ActionType: "OK",
                data: {
                    username: updatedUser.username,
                    gender: updatedUser.gender,
                    introduction: updatedUser.introduction,
                    avatar: updatedUser.avatar,
                    phone: updatedUser.phone,
                    email: updatedUser.email,
                    phoneVerified: updatedUser.phoneVerified,
                    emailVerified: updatedUser.emailVerified,
                    addresses: updatedUser.addresses
                }
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "更新失败"
            })
        }
    },
    
    // 添加收货地址接口
    addAddress: async (req, res) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1]
            if (!token) {
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }

            const payload = JWT.verify(token)
            if (!payload) {
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }

            const { address } = req.body
            await UserService.addAddress({
                _id: payload._id,
                address
            })

            res.send({
                ActionType: "OK",
                message: "地址添加成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "地址添加失败"
            })
        }
    },
    
    // 更新收货地址接口
    updateAddress: async (req, res) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1]
            if (!token) {
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }

            const payload = JWT.verify(token)
            if (!payload) {
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }

            const { addressId, address } = req.body
            await UserService.updateAddress({
                _id: payload._id,
                addressId,
                address
            })

            res.send({
                ActionType: "OK",
                message: "地址更新成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "地址更新失败"
            })
        }
    },
    
    // 删除收货地址接口
    deleteAddress: async (req, res) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1]
            if (!token) {
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }

            const payload = JWT.verify(token)
            if (!payload) {
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }

            const { addressId } = req.body
            await UserService.deleteAddress({
                _id: payload._id,
                addressId
            })

            res.send({
                ActionType: "OK",
                message: "地址删除成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "地址删除失败"
            })
        }
    },
    
    // 设置默认收货地址接口
    setDefaultAddress: async (req, res) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1]
            if (!token) {
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }

            const payload = JWT.verify(token)
            if (!payload) {
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }

            const { addressId } = req.body
            await UserService.setDefaultAddress({
                _id: payload._id,
                addressId
            })

            res.send({
                ActionType: "OK",
                message: "默认地址设置成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "默认地址设置失败"
            })
        }
    },
    
    // 头像上传和更新用户信息接口
    upload:async (req, res) => {
        try {
            console.log('接收的到的用户修改数据:',req.body,req.file)
            const {username,introduction,gender} = req.body
        const token = req.headers["authorization"]?.split(" ")[1]
        if (!token) {
            res.status(401).send({
                code: "-1",
                error: "未授权"
            })
            return
        }
        const avatar = req.file?`/avataruploads/${req.file.filename}`:""
        var payload = JWT.verify(token)
        if (!payload) {
            res.status(401).send({
                code: "-1",
                error: "token过期或无效"
            })
            return
        }
            
            // 验证并处理gender字段
            let genderNum = Number(gender);
            if (isNaN(genderNum)) {
                genderNum = 0; // 默认值为0（保密）
            }
            genderNum = Math.floor(genderNum); // 确保是整数
            if (genderNum < 0 || genderNum > 2) {
                genderNum = 0; // 确保性别值在有效范围内
            }

            console.log('JWT令牌中的用户ID:', payload._id);
            console.log('要更新的gender值:', genderNum);
            
            // 更新用户信息
            const updateResult = await UserService.updateUserInfo({
                _id:payload._id,
                username,
                introduction,
                gender:genderNum,
                avatar
            });
            console.log('数据库更新结果:', updateResult);
            
            // 获取更新后的用户信息
            const updatedUser = await UserModel.findById(payload._id, [
                'username',
                'gender',
                'introduction',
                'avatar',
                'phone',
                'email',
                'phoneVerified',
                'emailVerified',
                'addresses'
            ]);
            
            res.send({
                ActionType:"OK",
                data:{
                    username: updatedUser.username,
                    introduction: updatedUser.introduction,
                    gender: updatedUser.gender,
                    avatar: updatedUser.avatar
                }
            })
        } catch (error) {
            console.error('=== upload 错误详细信息 ===')
            console.error('错误类型:', error.name)
            console.error('错误信息:', error.message)
            console.error('错误堆栈:', error.stack)
            console.error('请求体:', req.body)
            console.error('请求文件:', req.file)
            console.error('请求头:', req.headers)
            res.status(500).send({
                code: "-1",
                error: "更新失败，服务器内部错误",
                details: error.message
            })
        }
    },
    
    // 获取用户信息（从用户表直接获取）
    getUserInfo:async (req, res) => {
        try {
            const token = req.headers["authorization"]?.split(" ")[1]
            
            if (!token) {
                res.status(401).send({
                    code: "-1",
                    error: "未授权"
                })
                return
            }
            
            const payload = JWT.verify(token)
            if (!payload) {
                res.status(401).send({
                    code: "-1",
                    error: "token过期或无效"
                })
                return
            }
            
            // 从UserModel直接获取用户信息，使用token中的用户ID
            const result = await UserModel.findOne({ _id: payload._id }, {
                username: 1,
                gender: 1,
                introduction: 1,
                avatar: 1,
                role: 1,
                phone: 1,
                email: 1,
                phoneVerified: 1,
                emailVerified: 1,
                addresses: 1
            })
            
            if (result) {
                res.send({
                    ActionType: "OK",
                    data: result
                })
            } else {
                res.status(404).send({
                    code: "-1",
                    error: "用户不存在"
                })
            }
        } catch (error) {
            console.error('=== getUserInfo 错误详细信息 ===')
            console.error('错误类型:', error.name)
            console.error('错误信息:', error.message)
            console.error('错误堆栈:', error.stack)
            res.status(500).send({
                code: "-1",
                error: "获取用户信息失败",
                details: error.message
            })
        }
    },
    
    // 发送邮箱验证码接口
    sendEmailCode: async (req, res) => {
        try {
            const { email } = req.body
            await UserService.sendEmailCode({ email })
            res.send({
                ActionType: "OK",
                message: "验证码发送成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "验证码发送失败"
            })
        }
    },
    
    // 发送手机验证码接口
    sendSmsCode: async (req, res) => {
        try {
            const { phone } = req.body
            await UserService.sendSmsCode({ phone })
            res.send({
                ActionType: "OK",
                message: "验证码发送成功"
            })
        } catch (error) {
            res.send({
                code: "-1",
                error: "验证码发送失败"
            })
        }
    },
    
    // 验证邮箱验证码接口
    verifyEmailCode: async (req, res) => {
        try {
            const { email, code } = req.body
            const result = await UserService.verifyEmailCode({ email, code })
            if (result) {
                res.send({
                    ActionType: "OK",
                    message: "验证码验证成功"
                })
            } else {
                res.send({
                    code: "-1",
                    error: "验证码错误或已过期"
                })
            }
        } catch (error) {
            res.send({
                code: "-1",
                error: "验证失败"
            })
        }
    },
    
    // 验证手机验证码接口
    verifySmsCode: async (req, res) => {
        try {
            const { phone, code } = req.body
            const result = await UserService.verifySmsCode({ phone, code })
            if (result) {
                res.send({
                    ActionType: "OK",
                    message: "验证码验证成功"
                })
            } else {
                res.send({
                    code: "-1",
                    error: "验证码错误或已过期"
                })
            }
        } catch (error) {
            res.send({
                code: "-1",
                error: "验证失败"
            })
        }
    },
    
    // 忘记密码接口
    forgotPassword: async (req, res) => {
        try {
            const { username, newPassword } = req.body
            const result = await UserService.forgotPassword({ username, newPassword })
            if (result) {
                res.send({
                    ActionType: "OK",
                    message: "密码重置成功"
                })
            } else {
                res.send({
                    code: "-1",
                    error: "用户名不存在"
                })
            }
        } catch (error) {
            res.send({
                code: "-1",
                error: "密码重置失败"
            })
        }
    }
}

module.exports = UserController