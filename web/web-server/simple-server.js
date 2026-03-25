// 简单的服务器测试脚本
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 连接数据库
mongoose.connect('mongodb://localhost:27017/airModel', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('MongoDB连接成功');
})
.catch(err => {
  console.error('MongoDB连接失败:', err.message);
  process.exit(1);
});

// 创建Express应用
const app = express();
const port = 3005;

// 使用CORS中间件
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 测试路由
app.get('/', (req, res) => {
  res.send('服务器正在运行！');
});

// 启动服务器
app.listen(port, () => {
  console.log(`服务器正在运行，端口：${port}`);
});

console.log('简单服务器已启动');
