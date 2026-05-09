<!-- 商品卡片组件 -->
<template>
  <div class="product-card" @click="goToDetail">
    <div class="product-image">
      <el-image
        :src="`http://localhost:3005${product.cover}`"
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
        <span :class="{'stock-low': product.stock <= 0}">库存: {{ Math.max(0, product.stock || 0) }}</span>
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
    // 检查库存
    if (props.product.stock <= 0) {
      ElMessage.warning('缺货中，再看看其他商品吧！')
      return
    }
    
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
    
    if (res.ActionType === 'OK') {
      ElMessage.success('已添加到购物车')
    } else {
      ElMessage.error(res.error || '添加到购物车失败')
    }
  } catch (error) {
    console.error('添加到购物车失败:', error)
    ElMessage.error('添加到购物车失败，请检查网络或重试')
  }
}
</script>

<style scoped lang="scss">
.product-card {
  background: rgba(17, 40, 88, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  overflow: hidden;
  transition: all .35s cubic-bezier(.2, .8, .2, 1);
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.product-card:hover {
  transform: translateY(-6px);
  border-color: rgba(78, 205, 196, 0.35);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(78, 205, 196, 0.15);
}

.product-image {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: #0a0e27;
}

:deep(.product-image .el-image) {
  width: 100%;
  height: 100%;
  transition: transform .5s ease;
}

.product-card:hover :deep(.product-image .el-image) {
  transform: scale(1.06);
}

.sales-tag {
  position: absolute;
  top: 12px;
  left: 12px;
  background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%);
  color: #1a1a1a;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  box-shadow: 0 4px 12px rgba(255, 107, 53, 0.4);
  z-index: 2;
}

.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #0a0e27 0%, #0b1530 100%);
  color: #64748b;
}

.image-error .el-icon {
  font-size: 44px;
  margin-bottom: 10px;
  color: #4ecdc4;
  opacity: .7;
}

.product-info {
  padding: 16px 16px 12px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-title {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  min-height: 42px;
  letter-spacing: .5px;
}

.product-price {
  color: #ff6b35;
  margin-bottom: 12px;
  font-weight: 800;
  text-shadow: 0 0 12px rgba(255, 107, 53, 0.25);
}

.price-symbol {
  font-size: 15px;
  margin-right: 2px;
}

.price-value {
  font-size: 24px;
  letter-spacing: 1px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #94a3b8;
  letter-spacing: 1px;
}

.stock-low {
  color: #ff6b35;
  font-weight: 700;
}

.product-actions {
  padding: 0 16px 16px;
  display: flex;
  justify-content: center;
}

:deep(.product-actions .el-button) {
  width: 100%;
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
  border: none;
  color: #0b1530;
  font-weight: 700;
  letter-spacing: 2px;
  height: 38px;
  font-size: 14px;
  box-shadow: 0 6px 16px rgba(78, 205, 196, 0.3);
  transition: all .25s ease;
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 20px rgba(78, 205, 196, 0.45);
    background: linear-gradient(135deg, #7ee8df 0%, #ffd166 100%);
  }
}
</style>
