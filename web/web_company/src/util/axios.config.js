import axios from 'axios'

// 创建axios实例
const service = axios.create({
  baseURL: 'http://localhost:3005',
  timeout: 30000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    
    // 如果token存在，添加到请求头
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    
    // 打印请求信息用于调试
    console.log('发送请求:', config.method.toUpperCase(), config.url)
    console.log('请求头:', config.headers)
    
    return config
  },
  error => {
    // 请求错误处理
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    // 打印响应信息用于调试
    console.log('收到响应:', response.status, response.config.url)
    console.log('响应头:', response.headers)
    console.log('响应数据:', response.data)
    
    // 特别记录购物车相关请求的响应
    if (response.config.url.includes('/cart/')) {
      console.log('=== 购物车请求详细信息 ===')
      console.log('请求URL:', response.config.url)
      console.log('请求方法:', response.config.method)
      console.log('请求头:', response.config.headers)
      console.log('响应状态:', response.status)
      console.log('响应数据:', JSON.stringify(response.data, null, 2))
      console.log('==========================')
    }
    
    // 返回响应数据
    return response.data
  },
  error => {
    // 响应错误处理
    console.error('=== 响应错误详细信息 ===')
    console.error('错误类型:', error.name)
    console.error('错误信息:', error.message)
    if (error.response) {
      console.error('响应状态码:', error.response.status)
      console.error('响应数据:', error.response.data)
      console.error('响应头:', error.response.headers)
    } else if (error.request) {
      console.error('请求已发送，但没有收到响应:', error.request)
      console.error('请求URL:', error.config ? error.config.url : '未知')
      console.error('请求方法:', error.config ? error.config.method : '未知')
      console.error('请求数据:', error.config ? error.config.data : '未知')
    } else {
      console.error('请求配置错误:', error.config)
    }
    console.error('==========================')
    return Promise.reject(error)
  }
)

export default service