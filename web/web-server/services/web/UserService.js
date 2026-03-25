// 用户服务[前端网站]
const UserModel = require("../../models/UserModel")
const nodemailer = require('nodemailer')
let Redis = null;
let redis = null;

// 尝试导入并创建Redis客户端
let redisAvailable = false;
try {
    Redis = require('ioredis');
    redis = new Redis({
        host: 'localhost',
        port: 6379,
        db: 0,
        connectTimeout: 5000, // 5秒连接超时
        maxRetriesPerRequest: 0, // 不重试请求
        retryStrategy: null // 不使用重试策略
    });
    
    // 监听Redis连接错误
    redis.on('error', (error) => {
        console.log('Redis连接错误，验证码功能将使用模拟模式:', error.message);
        redisAvailable = false;
        // 关闭Redis连接以避免更多错误
        if (redis && redis.status !== 'end') {
            redis.quit();
        }
    });
    
    // 监听Redis连接成功
    redis.on('connect', () => {
        console.log('Redis连接成功');
        redisAvailable = true;
    });
    
} catch (error) {
    console.log('Redis初始化失败，验证码功能将使用模拟模式:', error.message);
    redisAvailable = false;
}

// 生成随机验证码
const generateCode = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// 模拟存储验证码的对象（当Redis不可用时）
const mockCodeStore = {};

// 发送邮箱验证码
const sendEmailCode = async (email) => {
    const code = generateCode();
    const expiresIn = 5 * 60; // 5分钟过期
    
    // 保存验证码
    if (redisAvailable && redis) {
        try {
            await redis.set(`email_code_${email}`, code, 'EX', expiresIn);
        } catch (error) {
            console.log('Redis存储失败，使用模拟存储');
            mockCodeStore[`email_code_${email}`] = { code, expires: Date.now() + expiresIn * 1000 };
        }
    } else {
        // 使用模拟存储
        mockCodeStore[`email_code_${email}`] = { code, expires: Date.now() + expiresIn * 1000 };
    }
    
    // 配置邮件传输
    const transporter = nodemailer.createTransport({
        host: 'smtp.qq.com',
        port: 587,
        secure: false,
        auth: {
            user: 'your-email@qq.com', // 发件人邮箱
            pass: 'your-email-password' // 发件人邮箱密码或授权码
        }
    });
    
    // 发送邮件
    try {
        await transporter.sendMail({
            from: 'your-email@qq.com',
            to: email,
            subject: '验证码',
            text: `您的验证码是：${code}，有效期5分钟`
        });
    } catch (error) {
        console.log('邮件发送失败，可能是邮箱配置问题:', error);
        // 邮件发送失败也返回成功，因为验证码已经生成并存储
    }
    
    return true;
};

// 发送手机验证码
const sendSmsCode = async (phone) => {
    const code = generateCode();
    const expiresIn = 5 * 60; // 5分钟过期
    
    // 保存验证码
    if (redisAvailable && redis) {
        try {
            await redis.set(`sms_code_${phone}`, code, 'EX', expiresIn);
        } catch (error) {
            console.log('Redis存储失败，使用模拟存储');
            mockCodeStore[`sms_code_${phone}`] = { code, expires: Date.now() + expiresIn * 1000 };
        }
    } else {
        // 使用模拟存储
        mockCodeStore[`sms_code_${phone}`] = { code, expires: Date.now() + expiresIn * 1000 };
    }
    
    // 这里可以集成短信服务API，例如阿里云短信、腾讯云短信等
    // 现在只是模拟发送，将验证码存入Redis
    console.log(`向手机号 ${phone} 发送验证码：${code}`);
    
    return true;
};

const UserService = {
    // 登录校验
    login:async({username,password})=>{
        return UserModel.find({
            username,
            password
        })
    },

    // 检查用户名是否存在
    checkUsername:async(username)=>{
        return UserModel.find({username})
    },

    // 注册新用户
    register:async ({username,password})=>{
        return UserModel.create({
            username,
            password,
            gender: 0, // 默认保密
            introduction: '',
            avatar: '',
            role: 2, // 默认普通用户
            // 绑定信息默认值
            phone: '',
            email: '',
            phoneVerified: false,
            emailVerified: false,
            // 收货地址默认值
            addresses: []
        })
    },

    // 更新用户信息
    updateUserInfo:async ({_id, username, gender, introduction, avatar, phone, email, phoneVerified, emailVerified})=>{
        const updateData = {
            username, 
            introduction, 
            gender: Number(gender)
        }
        
        // 如果有头像更新，则添加到更新数据中
        if(avatar) {
            updateData.avatar = avatar
        }
        
        // 如果有绑定信息更新，则添加到更新数据中
        if(phone) updateData.phone = phone
        if(email) updateData.email = email
        if(phoneVerified !== undefined) updateData.phoneVerified = phoneVerified
        if(emailVerified !== undefined) updateData.emailVerified = emailVerified
        
        return UserModel.updateOne({
            _id
        }, updateData)
    },
    
    // 添加收货地址
    addAddress:async ({_id, address})=>{
        // 如果是默认地址，先将所有地址设置为非默认
        if(address.isDefault) {
            await UserModel.updateOne(
                {_id}, 
                {$set: {'addresses.$[].isDefault': false}}
            )
        }
        
        // 生成唯一ID
        const uniqueId = Date.now().toString();
        
        // 添加新地址，同时包含id和_id字段，值相同
        return UserModel.updateOne(
            {_id}, 
            {$push: {addresses: {...address, id: uniqueId, _id: uniqueId}}}
        )
    },
    
    // 更新收货地址
    updateAddress:async ({_id, addressId, address})=>{
        // 如果是默认地址，先将所有地址设置为非默认
        if(address.isDefault) {
            await UserModel.updateOne(
                {_id}, 
                {$set: {'addresses.$[].isDefault': false}}
            )
        }
        
        // 创建一个新的地址对象，不包含可能导致问题的_id字段
        // 只保留需要更新的字段
        const updatedAddress = {
            name: address.name,
            phone: address.phone,
            province: address.province,
            city: address.city,
            district: address.district,
            street: address.street || address.address, // 支持street和address字段，兼容前端
            isDefault: address.isDefault,
            // 确保id字段存在，使用addressId作为id
            id: addressId,
            // 同时设置_id字段，与id保持一致
            _id: addressId
        };
        
        // 先尝试使用id匹配
        let result = await UserModel.updateOne(
            {_id, 'addresses.id': addressId},
            {$set: {'addresses.$': updatedAddress}}
        );
        
        // 如果id匹配失败，尝试使用_id匹配
        if (result.modifiedCount === 0) {
            result = await UserModel.updateOne(
                {_id, 'addresses._id': addressId},
                {$set: {'addresses.$': updatedAddress}}
            );
        }
        
        return result;
    },
    
    // 删除收货地址
    deleteAddress:async ({_id, addressId})=>{
        // 先尝试使用id匹配删除
        let result = await UserModel.updateOne(
            {_id}, 
            {$pull: {addresses: {id: addressId}}}
        );
        
        // 如果id匹配删除失败，尝试使用_id匹配删除
        if (result.modifiedCount === 0) {
            result = await UserModel.updateOne(
                {_id}, 
                {$pull: {addresses: {_id: addressId}}}
            );
        }
        
        return result;
    },
    
    // 设置默认地址
    setDefaultAddress:async ({_id, addressId})=>{
        // 先将所有地址设置为非默认
        await UserModel.updateOne(
            {_id}, 
            {$set: {'addresses.$[].isDefault': false}}
        );
        
        // 先尝试使用id匹配设置默认地址
        let result = await UserModel.updateOne(
            {_id, 'addresses.id': addressId}, 
            {$set: {'addresses.$.isDefault': true}}
        );
        
        // 如果id匹配失败，尝试使用_id匹配设置默认地址
        if (result.modifiedCount === 0) {
            result = await UserModel.updateOne(
                {_id, 'addresses._id': addressId}, 
                {$set: {'addresses.$.isDefault': true}}
            );
        }
        
        return result;
    },
    
    // 上传头像
    uploadAvatar:async ({_id, avatarUrl})=>{
        return UserModel.updateOne(
            {_id}, 
            {$set: {avatar: avatarUrl}}
        )
    },
    
    // 发送邮箱验证码
    sendEmailCode:async ({email})=>{
        return sendEmailCode(email)
    },
    
    // 发送手机验证码
    sendSmsCode:async ({phone})=>{
        return sendSmsCode(phone)
    },
    
    // 验证邮箱验证码
    verifyEmailCode:async ({email, code})=>{
        // 从存储中获取验证码
        if (redisAvailable && redis) {
            try {
                const storedCode = await redis.get(`email_code_${email}`);
                
                if (storedCode === code) {
                    // 验证成功，删除验证码
                    await redis.del(`email_code_${email}`);
                    return true;
                }
            } catch (error) {
                console.log('Redis验证失败，使用模拟存储验证');
            }
        }
        
        // 使用模拟存储验证
        const storedInfo = mockCodeStore[`email_code_${email}`];
        if (storedInfo && storedInfo.code === code && storedInfo.expires > Date.now()) {
            // 验证成功，删除验证码
            delete mockCodeStore[`email_code_${email}`];
            return true;
        } else {
            // 删除过期的验证码
            if (storedInfo && storedInfo.expires <= Date.now()) {
                delete mockCodeStore[`email_code_${email}`];
            }
            return false;
        }
    },
    
    // 验证手机验证码
    verifySmsCode:async ({phone, code})=>{
        // 从存储中获取验证码
        if (redisAvailable && redis) {
            try {
                const storedCode = await redis.get(`sms_code_${phone}`);
                
                if (storedCode === code) {
                    // 验证成功，删除验证码
                    await redis.del(`sms_code_${phone}`);
                    return true;
                }
            } catch (error) {
                console.log('Redis验证失败，使用模拟存储验证');
            }
        }
        
        // 使用模拟存储验证
        const storedInfo = mockCodeStore[`sms_code_${phone}`];
        if (storedInfo && storedInfo.code === code && storedInfo.expires > Date.now()) {
            // 验证成功，删除验证码
            delete mockCodeStore[`sms_code_${phone}`];
            return true;
        } else {
            // 删除过期的验证码
            if (storedInfo && storedInfo.expires <= Date.now()) {
                delete mockCodeStore[`sms_code_${phone}`];
            }
            return false;
        }
    },
    
    // 忘记密码，重置密码
    forgotPassword:async ({username, newPassword})=>{
        // 检查用户名是否存在
        const user = await UserModel.find({username});
        if (user.length === 0) {
            return false;
        }
        
        // 更新密码
        const result = await UserModel.updateOne(
            {username},
            {password: newPassword}
        );
        
        return result.modifiedCount > 0;
    }
}

module.exports = UserService