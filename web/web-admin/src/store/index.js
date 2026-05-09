import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useAdminStore = defineStore('admin', () => {
  const isGetterRouter = ref(false)
  const isCollapsed = ref(false)
  const userInfo = ref({})

  const changeGetterRouter = (value) => {
    isGetterRouter.value = value
  }

  const changeCollapsed = () => {
    isCollapsed.value = !isCollapsed.value
  }

  const changeUserInfo = (value) => {
    userInfo.value = {
      ...userInfo.value,
      ...value
    }
  }

  const clearUserInfo = () => {
    userInfo.value = {}
    isGetterRouter.value = false
    localStorage.removeItem('admin-userInfo')
    localStorage.removeItem('admin-isGetterRouter')
  }

  const savePersistedState = () => {
    if (userInfo.value && Object.keys(userInfo.value).length > 0) {
      localStorage.setItem('admin-userInfo', JSON.stringify(userInfo.value))
    }
  }

  const loadPersistedState = () => {
    const savedIsCollapsed = localStorage.getItem('admin-isCollapsed')
    const savedUserInfo = localStorage.getItem('admin-userInfo')
    
    if (savedIsCollapsed !== null) {
      isCollapsed.value = JSON.parse(savedIsCollapsed)
    }
    
    if (savedUserInfo !== null) {
      userInfo.value = JSON.parse(savedUserInfo)
    }
  }

  watch(userInfo, (newValue) => {
    if (newValue && Object.keys(newValue).length > 0) {
      localStorage.setItem('admin-userInfo', JSON.stringify(newValue))
    }
  }, { deep: true })

  watch(isCollapsed, (newValue) => {
    localStorage.setItem('admin-isCollapsed', JSON.stringify(newValue))
  })

  return {
    isGetterRouter,
    isCollapsed,
    userInfo,
    changeGetterRouter,
    changeCollapsed,
    changeUserInfo,
    clearUserInfo,
    loadPersistedState,
    savePersistedState
  }
})
