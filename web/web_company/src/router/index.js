import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'// 首页
import Models from '../views/Models.vue'// 模型分类
import Cart from '../views/Cart.vue'// 购物车
import Login from '../views/Login.vue'// 登录
import Register from '../views/Register.vue'// 注册
import ResetPassword from '../views/ResetPassword.vue'// 重置密码
import UserProfile from '../views/UserProfile.vue'// 个人中心
import ProductDetail from '../views/ProductDetail.vue'// 商品详情
import Order from '../views/Order.vue'// 订单页面
import OrderDetail from '../views/OrderDetail.vue'// 订单详情页面
import PaySuccess from '../views/PaySuccess.vue'// 支付成功页面

import NProgress from 'nprogress'// 进度条样式模块
import 'nprogress/nprogress.css'
const routes = [
  {// 首页
    path: '/',
    name: 'home',
    component: Home
  },
  {
    // 模型分类
    path: '/models',
    name: 'models',
    component: Models
  },
  {
    // 模型分类-按ID
    path: '/models/:id',
    name: 'modelsByCategory',
    component: Models
  },
  {
    // 重定向/product-list到/models
    path: '/product-list',
    redirect: '/models'
  },
  {
    // 重定向/product-list/:id到/models/:id
    path: '/product-list/:id',
    redirect: '/models/:id'
  },

  {// 购物车
    path: '/cart',
    name: 'cart',
    component: Cart
  },
  {// 登录
    path: '/login',
    name: 'login',
    component: Login
  },
  {// 注册
    path: '/register',
    name: 'register',
    component: Register
  },

  {// 重置密码
    path: '/resetPassword',
    name: 'resetPassword',
    component: ResetPassword
  },
  {// 个人中心
    path: '/profile',
    name: 'profile',
    component: UserProfile
  },
  {
    // 商品详情
    path: '/product/:productId',
    name: 'product-detail',
    component: ProductDetail
  },
  {
    // 订单页面
    path: '/order',
    name: 'order',
    component: Order
  },
  {
    // 订单详情页面
    path: '/order/detail/:id',
    name: 'order-detail',
    component: OrderDetail
  },
  {
    // 支付成功页面
    path: '/pay-success',
    name: 'pay-success',
    component: PaySuccess
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})


router.beforeEach((to, from, next) => {
  NProgress.start();
  next()
})

router.afterEach((to, from, next) => {
  NProgress.done();
  // next()
})


export default router
