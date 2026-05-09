<!-- 顶部区域 -->
<template>
    <div class="navbar">
        <el-menu
            :default-active="route.fullPath"
            class="el-menu-demo"
            mode="horizontal"
            :router = "true"
        >
            <el-menu-item index="/">首页</el-menu-item>
            <el-menu-item index="/models">航模市场</el-menu-item>
            <el-menu-item index="/cart">购物车</el-menu-item>
        </el-menu>
        <div class="right">
            <!-- 根据登录状态显示不同内容 -->
            <template v-if="isLogin">
                <el-dropdown>
                    <span class="el-dropdown-link">
                        <el-avatar :size="32" :src="avatarUrl">{{ userInfo?.username?.charAt(0) }}</el-avatar>
                        <span>{{ userInfo?.username }}</span>
                        <el-icon class="el-icon--right"><arrow-down /></el-icon>
                    </span>
                    <template #dropdown>
                        <el-dropdown-menu>
                            <el-dropdown-item @click="goToProfile">个人中心</el-dropdown-item>
                            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </template>
            <template v-else>
                <el-button type="primary" @click="goToLogin">登录</el-button>
                <el-button @click="goToRegister">注册</el-button>
            </template>
        </div>
    </div>
</template>
<script setup>
import {useRoute} from 'vue-router'
import {useRouter} from 'vue-router'
import { computed } from 'vue'
import { useUserStore } from '@/store'
import { ArrowDown } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 获取登录状态
const isLogin = computed(() => userStore.getIsLogin)
// 获取用户信息
const userInfo = computed(() => userStore.getUserInfo)
// 计算头像URL
const avatarUrl = computed(() =>
  userInfo.value?.avatar
    ? `http://localhost:3005${userInfo.value.avatar}`
    : `https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png`
)

// 跳转到登录页面
const goToLogin = () => {
    router.push('/login')
}

// 跳转到注册页面
const goToRegister = () => {
    router.push('/register')
}

// 跳转到个人中心
const goToProfile = () => {
    router.push('/profile')
}

// 退出登录
const handleLogout = () => {
    userStore.logout()
    router.push('/')
}
</script>
<style scoped lang="scss">
.navbar {
    position: sticky;
    top: 0;
    z-index: 1000;
    background: rgba(11, 21, 48, 0.85);
    backdrop-filter: blur(14px) saturate(1.2);
    border-bottom: 1px solid rgba(78, 205, 196, 0.15);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

:deep(.el-menu) {
    background: transparent !important;
    border-bottom: none !important;
    padding-left: 24px;
}

:deep(.el-menu--horizontal > .el-menu-item) {
    color: #cbd5e1 !important;
    font-size: 15px;
    letter-spacing: 2px;
    border-bottom: 2px solid transparent !important;
    height: 58px;
    line-height: 58px;
    transition: all .25s ease;
    &:hover, &:focus {
        background: rgba(78, 205, 196, 0.08) !important;
        color: #4ecdc4 !important;
    }
    &.is-active {
        color: #4ecdc4 !important;
        border-bottom-color: #4ecdc4 !important;
        background: transparent !important;
    }
}

.right {
    position: fixed;
    top: 0;
    right: 24px;
    width: auto;
    height: 59px;
    line-height: 59px;
    text-align: center;
    display: flex;
    align-items: center;
    gap: 10px;
}

:deep(.right .el-button) {
    font-weight: 600;
    letter-spacing: 2px;
    border-radius: 10px;
    padding: 8px 20px;
    &.el-button--primary {
        background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
        border: none;
        color: #0b1530;
        box-shadow: 0 4px 14px rgba(78, 205, 196, 0.35);
        &:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(78, 205, 196, 0.5); }
    }
    &:not(.el-button--primary) {
        background: rgba(17, 40, 88, 0.6);
        color: #cbd5e1;
        border: 1px solid rgba(255, 255, 255, 0.15);
        &:hover {
            color: #4ecdc4;
            border-color: rgba(78, 205, 196, 0.4);
            background: rgba(17, 40, 88, 0.9);
        }
    }
}

.el-dropdown-link {
    display: flex;
    align-items: center;
    cursor: pointer;
    padding: 0 12px;
    height: 59px;
    color: #cbd5e1;
    transition: color .2s;
    &:hover { color: #4ecdc4; }
}

.el-dropdown-link span {
    margin: 0 6px;
    font-weight: 500;
}
</style>
