const mongoose = require('mongoose');
const UserModel = require('./models/UserModel');

// 连接数据库
mongoose.connect('mongodb://localhost:27017/modelmarket', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('数据库连接成功');
  
  // 检查是否已有用户
  const existingUsers = await UserModel.find();
  if (existingUsers.length > 0) {
    console.log('数据库中已有用户:', existingUsers.map(user => user.username));
    mongoose.disconnect();
    return;
  }
  
  // 创建测试用户
  const testUser = {
    username: 'testuser',
    password: '123456',
    role: 0,
    gender: 0,
    introduction: '测试用户',
    avatar: '',
    phone: '13800138000',
    email: 'test@example.com',
    phoneVerified: false,
    emailVerified: false,
    addresses: []
  };
  
  // 保存用户到数据库
  const result = await UserModel.create(testUser);
  console.log('测试用户创建成功:', result.username);
  console.log('登录信息:');
  console.log('  用户名:', testUser.username);
  console.log('  密码:', testUser.password);
  
  mongoose.disconnect();
}).catch(err => {
  console.error('数据库连接失败:', err);
});