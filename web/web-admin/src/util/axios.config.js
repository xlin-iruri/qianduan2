import axios from 'axios';
import { ElMessage } from 'element-plus';

// 设置axios默认配置
const service = axios.create({
  baseURL: 'http://localhost:3005',
  timeout: 30000
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 从localStorage获取token
    let token = localStorage.getItem('token') || '';
    if (token) {
      // 检查token是否已经包含Bearer前缀，如果没有则添加
      if (!token.startsWith('Bearer ')) {
        token = 'Bearer ' + token;
      }
      // 添加Authorization头
      config.headers['Authorization'] = token;
    }
    return config;
  },
  error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data;
    return res;
  },
  error => {
    console.error('响应错误:', error);
    let errorMessage = '网络异常，请稍后重试';
    
    if (error.response) {
      // 根据HTTP状态码设置错误信息
      switch (error.response.status) {
        case 401:
          errorMessage = '登录已过期，请重新登录';
          // 可以在这里添加跳转到登录页面的逻辑
          break;
        case 403:
          errorMessage = '没有权限访问该资源';
          break;
        case 404:
          errorMessage = '请求的资源不存在';
          break;
        case 500:
          errorMessage = '服务器内部错误';
          break;
        default:
          errorMessage = error.response.data?.error || error.response.data?.message || '请求失败';
      }
    } else if (error.request) {
      errorMessage = '请求超时，请检查网络连接';
    }
    
    ElMessage.error(errorMessage);
    return Promise.reject(error);
  }
);

export default service;