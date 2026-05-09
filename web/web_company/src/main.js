import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'// 引入element-plus
import 'element-plus/dist/index.css'// 引入组件库的样式
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'// 引入中文语言包
import axios from './util/axios.config'

const app = createApp(App)
const pinia = createPinia()

// 将axios实例挂载到全局
app.config.globalProperties.$axios = axios

app.use(ElementPlus, { locale: zhCn })
.use(pinia)
.use(router)
.mount('#app')