<template>
  <div class="pay-success-container">
    <div class="success-content">
      <div class="success-icon">
        <i class="el-icon-check"></i>
      </div>
      <h1>支付成功</h1>
      <p class="order-info">订单号: {{ orderNumber }}</p>
      <p class="success-message">您的订单已支付成功，感谢您的购买！</p>
      <div class="action-buttons">
        <el-button type="primary" @click="goToHome">返回首页</el-button>
        <el-button @click="goToOrderList">查看订单</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const orderNumber = ref('')

onMounted(() => {
  // 从URL参数中获取订单号
  const orderNum = route.query.orderNumber
  if (orderNum) {
    orderNumber.value = orderNum
    console.log('支付成功，订单号:', orderNum)
    ElMessage.success('支付成功！')
  } else {
    orderNumber.value = '未知'
  }
})

const goToHome = () => {
  router.push('/')
}

const goToOrderList = () => {
  router.push('/order-list')
}
</script>

<style scoped>
.pay-success-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.success-content {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 40px;
  text-align: center;
  max-width: 500px;
  width: 100%;
}

.success-icon {
  width: 80px;
  height: 80px;
  background-color: #67c23a;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 20px;
}

.success-icon i {
  font-size: 48px;
  color: #fff;
}

h1 {
  color: #303133;
  margin-bottom: 16px;
}

.order-info {
  color: #606266;
  margin-bottom: 8px;
  font-size: 16px;
}

.success-message {
  color: #909399;
  margin-bottom: 32px;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.action-buttons .el-button {
  min-width: 120px;
}
</style>
