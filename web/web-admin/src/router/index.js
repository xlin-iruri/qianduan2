import { createRouter, createWebHashHistory } from 'vue-router'

import Login from '../views/Login.vue'// 登录页面
import MainBox from '../views/MainBox.vue'// 项目框架页面(主盒子)
import NotFound from '../views/notfound/NotFound.vue'// 404页面
import { useAdminStore } from '../store/index' // 引入Pinia store
import RoutesConfig from './config.js'// 引入路由数据

const routes = [
  {// 根路径重定向到登录页
    path:'/',
    redirect: '/login'
  },
  {// 登录页面路由设置
    path:'/login',
    name:'login',
    component: Login
  },
  {// 项目框架页面(主盒子)路由设置
    path:'/mainbox',
    name:'mainbox',
    component: MainBox,
    redirect: '/mainbox/index',

    // 嵌套路由(根据权限动态添加)
  },
  { // 404 页面
    path:"/:pathMatch(.*)*",// 官网写法
    name:"Notfound",
    component:NotFound
  }
]

const router = createRouter({
  history: createWebHashHistory(),//设置路由模式
  routes
})

// [重点]设置路由守卫,判断用户是否登录,实现登录鉴权
/* 每次路由跳转之前 */
router.beforeEach((to, from, next) => {
  const adminStore = useAdminStore();
  if (to.name === "login") {
    next()
  } else {
    //如果授权(已经登录过了) next()
    //未授权, 重定向到login
    // 检查pinia中的用户信息，判断是否登录
    if (!adminStore.userInfo || !adminStore.userInfo.token) {
      next({
        path: "/login"
      })
    } else {
      // 对pinia中的登录标志为进行判断(第一次登录位false)
      if (!adminStore.isGetterRouter) {
        // 删除所有的嵌套路由(直接删除mainbox)
        router.removeRoute('mainbox')// 重新配置mainbox
        ConfigRouter()// 配置动态路由以及设置登录标志位
        next({// 让路由重新走一遍
          path: to.fullPath
        })
      }else{
        next()
      }
    }
  }
})


// [重点]动态添加路由 && 权限控制(路由控制)
const ConfigRouter = () => {
  const adminStore = useAdminStore();
  // 删除现有的mainbox路由，以便重新添加
  if(router.hasRoute("mainbox")){
    router.removeRoute("mainbox")
  }
  
  // 重新添加mainbox路由，包含所有子路由
  const mainBoxRoute = {
    path: "/mainbox",
    name: "mainbox",
    component: MainBox,
    children: []
  }
  
  // 对配置好的路由页面数据(数组)进行循环遍历,筛选出有权限的路由
  const accessibleRoutes = RoutesConfig.filter(item => checkPermission(item))
  mainBoxRoute.children = accessibleRoutes
  
  // 添加mainbox路由及其所有子路由
  router.addRoute(mainBoxRoute)

  //改变isGetterRouter =  true
  adminStore.changeGetterRouter(true)
}

// 判断当前登录用户的权限来分配路由
const checkPermission = (item)=>{
  const adminStore = useAdminStore();
  if(item.requireAdmin){
    // 只有role为0的管理员才能访问需要管理员权限的页面
    return adminStore.userInfo.role===0
  }
  return true
}

export default router
