// 文件上传工具类
import axios from './axios.config'

/**
 * 上传单个文件
 * @param {File} file - 文件对象
 * @param {string} url - 上传URL
 * @param {Object} options - 上传选项
 * @returns {Promise} 上传结果
 */
const uploadFile = async (file, url = '/webapi/upload', options = {}) => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    
    // 添加其他参数
    if (options.params) {
      for (const key in options.params) {
        formData.append(key, options.params[key])
      }
    }
    
    const response = await axios.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...options.headers
      },
      timeout: options.timeout || 30000
    })
    
    return response.data
  } catch (error) {
    console.error('文件上传失败:', error)
    throw error
  }
}

/**
 * 上传多个文件
 * @param {Array<File>} files - 文件数组
 * @param {string} url - 上传URL
 * @param {Object} options - 上传选项
 * @returns {Promise} 上传结果数组
 */
const uploadFiles = async (files, url = '/webapi/upload', options = {}) => {
  try {
    const uploadPromises = files.map(file => uploadFile(file, url, options))
    return await Promise.all(uploadPromises)
  } catch (error) {
    console.error('多文件上传失败:', error)
    throw error
  }
}

/**
 * 预览图片
 * @param {File} file - 图片文件
 * @returns {Promise<string>} 图片预览URL
 */
const previewImage = (file) => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('不是图片文件'))
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      resolve(e.target.result)
    }
    reader.onerror = (e) => {
      reject(new Error('图片预览失败'))
    }
    reader.readAsDataURL(file)
  })
}

/**
 * 获取文件大小的可读格式
 * @param {number} bytes - 文件大小（字节）
 * @returns {string} 可读的文件大小
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export default {
  uploadFile,
  uploadFiles,
  previewImage,
  formatFileSize
}
