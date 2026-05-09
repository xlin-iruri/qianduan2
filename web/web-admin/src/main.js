import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import Particles from "particles.vue3"
import '../util/axios.config.js'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { useAdminStore } from './store/index'

const app = createApp(App)
const pinia = createPinia()

app.use(Particles)
app.use(ElementPlus, { 
  locale: zhCn,
})
app.use(pinia)
app.use(router)

const adminStore = useAdminStore()
adminStore.loadPersistedState()

app.mount('#app')
