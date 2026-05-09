<template>
    <!-- 侧边栏(通过Pinia中的标志为来判断宽度[展开还是折叠]) -->
  <el-aside :width="adminStore.isCollapsed ? '64px' : '240px'">
    <!-- 设置侧边栏的属性 -->
    <el-menu
      :collapse="adminStore.isCollapsed"
      :collapse-transition="false"
      :router="true"
      :default-active="route.fullPath"
    >
      <!-- 控制台(单菜单) -->
      <el-menu-item index="/mainbox/index">
        <el-icon><home-filled /></el-icon>
        <span>首页</span>
      </el-menu-item>
      <!-- 个人中心(单菜单) -->
      <el-menu-item index="/mainbox/center">
        <el-icon>
          <avatar />
        </el-icon>
        <span>个人中心</span>
      </el-menu-item>

      <!-- 用户管理(多级菜单,仅管理员可见) -->
      <el-sub-menu index="/mainbox/user-manage" v-admin>
        <template #title>
          <el-icon>
            <user-filled />
          </el-icon>
          <span>用户管理</span>
        </template>
        <el-menu-item index="/mainbox/user-manage/adduser">添加用户</el-menu-item>
        <el-menu-item index="/mainbox/user-manage/userlist">用户列表</el-menu-item>
      </el-sub-menu>

      <!-- 订单管理(多级菜单) -->
      <el-sub-menu index="/mainbox/order-manage">
        <template #title>
          <el-icon>
            <document-copy />
          </el-icon>
          <span>订单管理</span>
        </template>
        <el-menu-item index="/mainbox/order-manage/orderlist">订单列表</el-menu-item>
        <el-menu-item index="/mainbox/order-manage/status">订单状态</el-menu-item>
      </el-sub-menu>

      <!-- 航模商品管理(多级菜单) -->
      <el-sub-menu index="/mainbox/product-manage">
        <template #title>
          <el-icon>
            <reading />
          </el-icon>
          <span>航模商品</span>
        </template>
        <el-menu-item index="/mainbox/product-manage/addproduct">添加商品</el-menu-item>
        <el-menu-item index="/mainbox/product-manage/productlist">商品列表</el-menu-item>
      </el-sub-menu>

      <!-- 评论管理(单菜单) -->
      <el-menu-item index="/mainbox/review-list">
        <el-icon><chat-line-round /></el-icon>
        <span>评论管理</span>
      </el-menu-item>

      <!-- 知识库管理(多级菜单,仅管理员可见) -->
      <el-sub-menu index="/mainbox/knowledge-manage" v-admin>
        <template #title>
          <el-icon>
            <collection />
          </el-icon>
          <span>知识库管理</span>
        </template>
        <el-menu-item index="/mainbox/knowledge-manage/list">文档管理</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </el-aside>
</template>
<script setup>
import { // 引入组件的图标
  HomeFilled,
  Avatar,
  UserFilled,
  MessageBox,
  Reading,
  Pointer,
  DocumentCopy,
  Collection,
  ChatLineRound,
} from "@element-plus/icons-vue";
import { useRoute } from "vue-router";// 引入全局router
import { useAdminStore } from "../../store";// 引入Pinia store
import { onMounted } from 'vue';

const adminStore = useAdminStore();
const route = useRoute();

// 组件挂载时加载持久化数据
onMounted(() => {
  adminStore.loadPersistedState();
});

// console.log('点击的选项跳转的路径:',route.fullPath)
const vAdmin = {
    mounted(el){
        // console.log('指令获取到的DOM',el)
        // 只有超级管理员(role=0)才能看到用户管理菜单
        if(adminStore.userInfo.role !==0){
            // 根据当前用户的角色类型来判断是否具有权限
            el.parentNode.removeChild(el)
        }
    }
}
</script>

<style lang="scss" scoped>
.el-aside {
  height: 100vh;

  .el-menu {
    height: 100vh;
  }
}
</style>

