// 引入mongodb数据库操作模块
const mongoose = require("mongoose")

// 添加数据库连接事件监听
mongoose.connection.on('connected', () => {
    console.log('MongoDB连接成功')
})

mongoose.connection.on('error', (err) => {
    console.error('MongoDB连接失败:', err.message)
})

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB连接断开')
})

// 连接数据库
const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/airModel", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    });
    console.log('数据库连接成功');
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    process.exit(1);
  }
};

connectDB();