// 更新admin用户为超级管理员
const mongoose = require('mongoose');
const UserModel = require('./models/UserModel');

// 连接数据库
mongoose.connect('mongodb://localhost:27017/airModel', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(async () => {
    console.log('MongoDB连接成功');
    
    try {
        // 更新admin用户的role为0
        const result = await UserModel.updateOne(
            { username: 'admin' },
            { role: 0 }
        );
        
        console.log('更新admin用户角色结果:', result);
        
        // 验证更新结果
        const updatedUser = await UserModel.findOne({ username: 'admin' });
        console.log('更新后的admin用户:', updatedUser);
        
        console.log('admin用户已成功更新为超级管理员');
    } catch (error) {
        console.error('更新admin用户角色失败:', error);
    } finally {
        // 关闭数据库连接
        mongoose.connection.close();
    }
}).catch(err => {
    console.error('MongoDB连接失败:', err.message);
});
