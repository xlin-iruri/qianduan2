<template>
    <!-- 顶部区域 -->
    <el-header>
        <div class="left">
            <el-icon @click="handleCollapsed">
                <Menu />
            </el-icon>
            <span style="margin-left:10px;">航模交易平台后台管理</span>
        </div>
        <div class="right">

            <span>欢迎 {{ adminStore.userInfo.username }} 回来</span>
            <!-- 下拉菜单 -->
            <el-dropdown>
                <span class="el-dropdown-link">
                    <!-- 显示真实头像或默认图标 -->
                    <img v-if="avatarUrl" :src="avatarUrl" class="user-avatar" />
                    <el-icon v-else :size="30" color="white">
                        <user />
                    </el-icon>
                </span>
                <!-- 设置下拉菜单的列表 -->
                <template #dropdown>
                    <el-dropdown-menu>
                        <el-dropdown-item @click="handleCenter">个人中心</el-dropdown-item>
                        <el-dropdown-item @click="handleLogout">退出</el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </el-header>
</template>
<script setup>
import { useAdminStore } from "../../store";
import {useRouter} from 'vue-router'
import { computed, onMounted } from 'vue'
import { Menu ,User} from "@element-plus/icons-vue";// 引入图标
const adminStore = useAdminStore();
const router = useRouter()

// 组件挂载时加载持久化数据
onMounted(() => {
  adminStore.loadPersistedState();
});

// 计算用户头像URL
const avatarUrl = computed(() =>
  adminStore.userInfo.avatar
    ? "http://localhost:3005" + adminStore.userInfo.avatar
    : null
);

// 收放侧边栏
const handleCollapsed = () => {
    adminStore.changeCollapsed();
};

const handleCenter = ()=>{
    router.push("/mainbox/center")
}

// 退出登录
const handleLogout = ()=>{
    localStorage.removeItem("token")
    adminStore.clearUserInfo();
    router.push({path: "/login", query: {t: Date.now()}})
}
</script>

<style lang="scss" scoped>
.el-header{
    background-color: #2d3a4b;
    color:white;
    width:100%;
    height: 60px;
    line-height: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;

}

.left,.right{
    display: flex;
}

.left{
    i{
        margin:auto;
        cursor: pointer;
    }
}
.right{
    .el-dropdown{
        margin:auto;
    }
    .user-avatar {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        vertical-align: middle;
    }
}
</style>
