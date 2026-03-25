<!-- 商品卡片组件 -->
<template>
  <div class="product-card" @click="goToDetail">
    <div class="product-image">
      <el-image
        :src="`http://localhost:3000${product.cover}`"
        :alt="product.title"
        fit="cover"
        preview-teleported
      >
        <template #error>
          <div class="image-error">
            <el-icon><Picture /></el-icon>
            <div>图片加载失败</div>
          </div>
        </template>
      </el-image>
      <div v-if="product.sales > 50" class="sales-tag">热销</div>
    </div>
    
    <div class="product-info">
      <div class="product-title">{{ product.title }}</div>
      <div class="product-price">
        <span class="price-symbol">¥</span>
        <span class="price-value">{{ product.price.toFixed(2) }}</span>
      </div>
      <div class="product-meta">
        <span class="sales">销量: {{ product.sales }}</span>
      </div>
    </div>
    
    <div class="product-actions">
      <el-button
        type="success"
        size="small"
        @click.stop="addCart"
        :icon="ShoppingCart"
      >
        加入购物车
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ShoppingCart, Picture } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from '../util/axios.config'

const router = useRouter()

const props = defineProps({
  // 商品信息
  product: {
    type: Object,
    required: true
  }
})

// 跳转到商品详情页
const goToDetail = () => {
  router.push(`/product/${props.product._id}`)
}

// 加入购物车
const addCart = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const res = await axios.post('/webapi/cart/add', {
      productId: props.product._id,
      quantity: 1
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.data.ActionType === 'OK') {
      ElMessage.success('已添加到购物车')
    } else {
      ElMessage.error(res.data.error || '添加到购物车失败')
    }
  } catch (error) {
    console.error('添加到购物车失败:', error)
    ElMessage.error('添加到购物车失败，请检查网络或重试')
  }
}
</script>

<style scoped>
.product-card {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.product-card:hover {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.sales-tag {
  position: absolute;
  top: 10px;
  left: 10px;
  background-color: #f56c6c;
  color: white;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  background-color: #f5f7fa;
  color: #909399;
}

.image-error .el-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.product-info {
  padding: 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  height: 40px;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
  margin-bottom: 8px;
}

.price-symbol {
  font-size: 14px;
}

.price-value {
  font-size: 18px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.product-actions {
  padding: 0 12px 12px;
  display: flex;
  justify-content: center;
}

.product-actions .el-button {
  width: 100%;
}
</style>
