import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 定义并导出 store
export const useUserStore = defineStore('user', () => {
  // 状态
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo')) || null) // 用户信息
  const isLogin = ref(!!localStorage.getItem('token')) // 登录状态

  // Getters
  const getUserInfo = computed(() => userInfo.value)
  const getIsLogin = computed(() => isLogin.value)

  // 动作
  const setUserInfo = (value) => {
    userInfo.value = value
    localStorage.setItem('userInfo', JSON.stringify(value))
  }

  const setIsLogin = (value) => {
    isLogin.value = value
  }

  const setToken = (token) => {
    localStorage.setItem('token', token)
  }

  const clearUserInfo = () => {
    userInfo.value = null
    isLogin.value = false
    localStorage.removeItem('userInfo')
    localStorage.removeItem('token')
  }

  // 登录
  const login = (userInfoData) => {
    console.log('login action参数:', userInfoData)
    console.log('userInfo.userInfo:', userInfoData.userInfo)
    console.log('userInfo.token:', userInfoData.token)
    
    setUserInfo(userInfoData.userInfo)
    setIsLogin(true)
    setToken(userInfoData.token)
    
    // 验证token是否被正确存储
    console.log('localStorage中的token:', localStorage.getItem('token'))
  }

  // 退出登录
  const logout = () => {
    clearUserInfo()
  }

  return {
    // 状态
    userInfo,
    isLogin,
    // Getters
    getUserInfo,
    getIsLogin,
    // 动作
    setUserInfo,
    setIsLogin,
    setToken,
    clearUserInfo,
    login,
    logout
  }
})
