// 测试登录接口的脚本
const axios = require('axios');

// 创建axios实例
const service = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 10000
});

// 发送登录请求
service.post('/webapi/user/login', {
  username: 'admin',
  password: '123123'
})
.then(response => {
  console.log('登录成功，响应数据：', response.data);
  console.log('响应头：', response.headers);
})
.catch(error => {
  console.error('登录失败，错误信息：', error.message);
  if (error.response) {
    console.error('响应状态码：', error.response.status);
    console.error('响应数据：', error.response.data);
    console.error('响应头：', error.response.headers);
  } else if (error.request) {
    console.error('请求已发送，但没有收到响应：', error.request);
  } else {
    console.error('请求配置错误：', error.config);
  }
});