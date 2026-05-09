<!-- 商品详情页面 -->
<template>
  <div class="product-detail-container">
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/models' }">航模市场</el-breadcrumb-item>
      <el-breadcrumb-item>{{ product?.title || '加载中...' }}</el-breadcrumb-item>
    </el-breadcrumb>
    
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="6" animated />
    </div>
    
    <div v-else-if="product" class="product-detail">
      <!-- 商品基本信息 -->
      <div class="product-basic">
        <div class="product-images">
          <el-image
              :src="`http://localhost:3005${product.cover}`"
              :alt="product.title"
              fit="contain"
              class="main-image"
              preview-teleported
            >
            <template #error>
              <div class="image-error">
                <el-icon><Picture /></el-icon>
                <div>图片加载失败</div>
              </div>
            </template>
          </el-image>
        </div>
        
        <div class="product-info">
          <h1 class="product-title">{{ product.title }}</h1>
          <div class="product-price-section">
            <span class="price-label">价格：</span>
            <span class="product-price">
              <span class="price-symbol">¥</span>
              <span class="price-value">{{ product.price.toFixed(2) }}</span>
            </span>
            <el-tag :type="product.sales > 50 ? 'danger' : 'info'" class="sales-tag">
              {{ product.sales > 50 ? '热销' : '新品' }}
            </el-tag>
          </div>
          <div class="product-meta">
            <span class="meta-item">
              <el-icon><Sell /></el-icon>
              销量：{{ product.sales }}
            </span>
          </div>
          
          <div class="product-description">
            <h3>商品简介</h3>
            <p>{{ product.introduction }}</p>
          </div>
          
          <!-- 购买选项 -->
          <div class="buy-options">
            <div class="quantity-section">
              <span class="quantity-label">数量：</span>
              <el-input-number
                v-model="quantity"
                :min="1"
                :max="product.stock || 0"
                :step="1"
                size="large"
                :disabled="!product.stock || product.stock <= 0"
              />
              <span class="stock-info">库存：{{ product.stock || 0 }}件</span>
            </div>
            
            <div class="action-buttons">
              <el-button
                type="primary"
                size="large"
                class="buy-now-btn"
                @click="buyNow"
              >
                <el-icon><CircleCheck /></el-icon>
                立即购买
              </el-button>
              <el-button
                type="success"
                size="large"
                class="add-to-cart-btn"
                @click="addToCart"
              >
                <el-icon><ShoppingCart /></el-icon>
                加入购物车
              </el-button>
              <el-button
                type="warning"
                size="large"
                class="favorite-btn"
                @click="toggleFavorite"
              >
                <el-icon v-if="isFavorited"><StarFilled /></el-icon>
                <el-icon v-else><Star /></el-icon>
                {{ isFavorited ? '已收藏' : '收藏' }}
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 商品固定内容区域 -->
      <div class="product-fixed-content">
        <!-- 商品特点 -->
        <el-card shadow="hover" class="fixed-content-card">
          <template #header>
            <div class="card-header">
              <h3>商品特点</h3>
            </div>
          </template>
          <div class="features-list">
            <div class="feature-item">
              <el-icon class="feature-icon"><CircleCheck /></el-icon>
              <span>高精度仿真，还原航天细节</span>
            </div>
            <div class="feature-item">
              <el-icon class="feature-icon"><CircleCheck /></el-icon>
              <span>高品质合金材质，耐腐蚀抗氧化</span>
            </div>
            <div class="feature-item">
              <el-icon class="feature-icon"><CircleCheck /></el-icon>
              <span>精细打磨工艺，表面光滑细腻</span>
            </div>
            <div class="feature-item">
              <el-icon class="feature-icon"><CircleCheck /></el-icon>
              <span>权威授权，收藏价值高</span>
            </div>
          </div>
        </el-card>
        
        <!-- 购买须知 -->
        <el-card shadow="hover" class="fixed-content-card">
          <template #header>
            <div class="card-header">
              <h3>购买须知</h3>
            </div>
          </template>
          <div class="purchase-notes">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="付款方式">支持微信支付、支付宝、银行卡等多种安全支付方式</el-descriptions-item>
              <el-descriptions-item label="发货时间">付款后24小时内发货，贵重航天模型采用定制包装</el-descriptions-item>
              <el-descriptions-item label="配送方式">默认顺丰保价快递，确保模型运输安全</el-descriptions-item>
              <el-descriptions-item label="退换政策">支持7天无理由退换货，需保持原包装及商品完好无损</el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
        
        <!-- 商品评价 -->
        <el-card shadow="hover" class="fixed-content-card">
          <template #header>
            <div class="card-header">
              <h3>商品评价 ({{ reviewStats.totalReviews }}条)</h3>
            </div>
          </template>
          
          <!-- 评价统计 -->
          <div class="review-stats" v-if="reviewStats.totalReviews > 0">
            <div class="stats-overview">
              <div class="stats-rating">
                <span class="rating-value">{{ reviewStats.avgRating }}</span>
                <el-rate v-model="reviewStats.avgRating" disabled allow-half />
                <span class="total-reviews">{{ reviewStats.totalReviews }}条评价</span>
              </div>
            </div>
            
            <!-- 评分分布 -->
            <div class="rating-distribution">
              <div class="distribution-item" v-for="star in [5, 4, 3, 2, 1]" :key="star">
                <span class="star-label">{{ star }}星</span>
                <el-progress 
                  :percentage="getRatingPercentage(star)" 
                  :stroke-width="8"
                  :show-text="false"
                />
                <span class="count">{{ reviewStats.ratingDistribution[star] || 0 }}</span>
              </div>
            </div>
          </div>
          
          <!-- 筛选标签 -->
          <div class="review-filters">
            <el-radio-group v-model="reviewFilter" size="small" @change="fetchReviews">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="good">好评</el-radio-button>
              <el-radio-button label="medium">中评</el-radio-button>
              <el-radio-button label="bad">差评</el-radio-button>
              <el-radio-button label="hasImage">有图</el-radio-button>
            </el-radio-group>
          </div>
          
          <!-- 评价列表 -->
          <div class="review-list" v-loading="reviewLoading">
            <div v-if="reviews.length === 0 && !reviewLoading" class="no-reviews">
              <el-empty description="暂无评价" :image-size="80" />
            </div>
            
            <div v-else class="review-item" v-for="review in reviews" :key="review._id">
              <div class="review-header">
                <el-avatar :size="40" :src="review.userId?.avatar ? `http://localhost:3005${review.userId.avatar}` : ''">
                  {{ review.userId?.username?.charAt(0) || '匿' }}
                </el-avatar>
                <div class="review-meta">
                  <span class="username">{{ review.userId?.username || '匿名用户' }}</span>
                  <el-rate v-model="review.rating" disabled />
                </div>
                <span class="review-time">{{ formatDate(review.createdAt) }}</span>
              </div>
              
              <div class="review-content">
                {{ review.content }}
              </div>
              
              <div class="review-images" v-if="review.images && review.images.length > 0">
                <el-image
                  v-for="(img, index) in review.images"
                  :key="index"
                  :src="`http://localhost:3005${img}`"
                  fit="cover"
                  class="review-image"
                  :preview-src-list="review.images.map(i => `http://localhost:3005${i}`)"
                  :initial-index="index"
                  preview-teleported
                />
              </div>
              
              <!-- 商家回复 -->
              <div class="merchant-reply" v-if="review.reply">
                <div class="reply-header">
                  <el-tag type="info" size="small">商家回复</el-tag>
                  <span class="reply-time">{{ formatDate(review.replyTime) }}</span>
                </div>
                <div class="reply-content">{{ review.reply }}</div>
              </div>
            </div>
            
            <!-- 分页 -->
            <div class="review-pagination" v-if="reviewTotal > reviewPageSize">
              <el-pagination
                v-model:current-page="reviewPage"
                :page-size="reviewPageSize"
                :total="reviewTotal"
                layout="prev, pager, next"
                @current-change="fetchReviews"
              />
            </div>
          </div>
        </el-card>
        
        <!-- 售后服务 -->
        <el-card shadow="hover" class="fixed-content-card">
          <template #header>
            <div class="card-header">
              <h3>售后服务</h3>
            </div>
          </template>
          <div class="after-sales">
            <div class="after-sales-item">
              <h4>质量保证</h4>
              <p>所有航天模型均为正品授权，经过严格质量检测，确保仿真度和材质符合标准</p>
            </div>
            <div class="after-sales-item">
              <h4>保修服务</h4>
              <p>航天模型自购买之日起享受12个月免费保修，人为损坏除外</p>
            </div>
            <div class="after-sales-item">
              <h4>专业支持</h4>
              <p>提供航天模型相关的专业知识咨询和收藏建议</p>
            </div>
          </div>
        </el-card>
      </div>
    </div>
    
    <div v-else class="no-product">
      <el-empty description="商品不存在" />
      <el-button type="primary" @click="goBack">返回列表</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  Picture, 
  Sell, 
  CircleCheck, 
  ShoppingCart, 
  Star, 
  StarFilled 
} from '@element-plus/icons-vue'
import axios from '../util/axios.config'

const route = useRoute()
const router = useRouter()

// 商品详情数据
const product = ref(null)
const loading = ref(true)
const quantity = ref(1)
const isFavorited = ref(false)

// 评价相关数据
const reviews = ref([])
const reviewStats = ref({
  totalReviews: 0,
  avgRating: 0,
  ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
})
const reviewLoading = ref(false)
const reviewPage = ref(1)
const reviewPageSize = ref(5)
const reviewTotal = ref(0)
const reviewFilter = ref('all')

// 获取商品详情
const fetchProductDetail = async () => {
  loading.value = true
  try {
    const { productId } = route.params
    const res = await axios.get('/webapi/product/detail', {
      params: {
        _id: productId
      }
    })
    
    if (res.ActionType === 'OK') {
      if (res.data) {
        product.value = res.data
        // 检查商品是否已被收藏
        checkFavorite()
        // 获取商品详情成功后，添加浏览记录
        addBrowseHistory()
        // 获取评价统计
        fetchReviewStats()
        // 获取评价列表
        fetchReviews()
      } else {
        // 商品不存在
        ElMessage.error('商品不存在或已下架')
        product.value = null
      }
    }
  } catch (error) {
    console.error('获取商品详情失败:', error)
    ElMessage.error('获取商品详情失败')
  } finally {
    loading.value = false
  }
}

// 获取评价统计
const fetchReviewStats = async () => {
  try {
    const res = await axios.get('/webapi/review/stats', {
      params: {
        productId: product.value._id
      }
    })
    
    if (res.ActionType === 'OK') {
      reviewStats.value = res.data
    }
  } catch (error) {
    console.error('获取评价统计失败:', error)
  }
}

// 获取评价列表
const fetchReviews = async () => {
  reviewLoading.value = true
  try {
    const params = {
      productId: product.value._id,
      page: reviewPage.value,
      pageSize: reviewPageSize.value
    }
    
    if (reviewFilter.value === 'hasImage') {
      params.hasImage = true
    } else if (reviewFilter.value === 'good') {
      params.ratingMin = 5
      params.ratingMax = 5
    } else if (reviewFilter.value === 'medium') {
      params.ratingMin = 2
      params.ratingMax = 4
    } else if (reviewFilter.value === 'bad') {
      params.ratingMin = 1
      params.ratingMax = 1
    }
    
    const res = await axios.get('/webapi/review/list', { params })
    
    if (res.ActionType === 'OK') {
      reviews.value = res.data.list
      reviewTotal.value = res.data.total
      console.log('评价数据:', res.data.list)
    }
  } catch (error) {
    console.error('获取评价列表失败:', error)
  } finally {
    reviewLoading.value = false
  }
}

// 计算评分百分比
const getRatingPercentage = (star) => {
  if (reviewStats.value.totalReviews === 0) return 0
  return Math.round((reviewStats.value.ratingDistribution[star] || 0) / reviewStats.value.totalReviews * 100)
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// 加入购物车
const addToCart = async () => {
  try {
    // 检查库存
    if (!product.value || product.value.stock <= 0) {
      ElMessage.warning('缺货中，再看看其他商品吧！')
      return
    }
    
    // 检查购买数量是否超过库存
    if (quantity.value > product.value.stock) {
      ElMessage.warning(`库存不足，当前库存${product.value.stock}件`)
      return
    }
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const res = await axios.post('/webapi/cart/add', {
      productId: product.value._id,
      quantity: quantity.value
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

// 立即购买
const buyNow = async () => {
  try {
    // 检查库存
    if (!product.value || product.value.stock <= 0) {
      ElMessage.warning('缺货中，再看看其他商品吧！')
      return
    }
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    // 跳转到订单确认页
    router.push({
      path: '/order',
      query: {
        items: JSON.stringify([{
          ...product.value,
          quantity: quantity.value
        }])
      }
    })
  } catch (error) {
    console.error('购买失败:', error)
    ElMessage.error('购买失败')
  }
}

// 检查商品是否已被收藏
const checkFavorite = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      isFavorited.value = false
      return
    }
    
    const res = await axios.get('/webapi/favorite/check', {
      params: {
        productId: product.value._id
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      isFavorited.value = res.data.isFavorite
    }
  } catch (error) {
    console.error('检查收藏状态失败:', error)
    isFavorited.value = false
  }
}

// 切换收藏状态
const toggleFavorite = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    if (isFavorited.value) {
      // 取消收藏
      const res = await axios.post('/webapi/favorite/remove', {
        productId: product.value._id
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (res.ActionType === 'OK') {
        isFavorited.value = false
        ElMessage.success('取消收藏成功')
      }
    } else {
      // 添加收藏
      const res = await axios.post('/webapi/favorite/add', {
        productId: product.value._id
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (res.ActionType === 'OK') {
        isFavorited.value = true
        ElMessage.success('收藏成功')
      }
    }
  } catch (error) {
    console.error('收藏操作失败:', error)
    ElMessage.error(error.response?.data?.error || '收藏操作失败')
  }
}

// 返回列表
const goBack = () => {
  router.push('/models')
}

// 添加浏览记录
const addBrowseHistory = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token || !product.value) {
      return
    }
    
    await axios.post('/webapi/history/add', {
      productId: product.value._id
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    // 无需显示提示，浏览记录是静默添加的
  } catch (error) {
    console.error('添加浏览记录失败:', error)
  }
}

// 页面加载时获取商品详情
onMounted(() => {
  fetchProductDetail()
})
</script>

<style scoped lang="scss">
/* ========== 深色航天主题 · 覆盖 ========== */
.product-detail-container {
  min-height: 100vh !important;
  background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed !important;
  padding: 40px 24px !important;
  max-width: none !important;
  color: #fff !important;
}
.product-detail-container :deep(.el-breadcrumb__inner),
.product-detail-container :deep(.el-breadcrumb__inner a) {
  color: #94a3b8 !important;
  font-weight: 500;
  transition: color .2s;
  &:hover { color: #4ecdc4 !important; }
}
.product-detail-container :deep(.el-breadcrumb__separator) { color: #475569 !important; }
.product-detail-container > * { max-width: 1200px; margin-left: auto; margin-right: auto; }

/* 商品基本信息卡片 */
.product-detail-container .product-basic,
.product-detail-container .product-detail-section,
.product-detail-container .similar-products,
.product-detail-container :deep(.fixed-content-card) {
  background: rgba(17, 40, 88, 0.6) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 18px !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35) !important;
  color: #cbd5e1;
}
.product-detail-container :deep(.el-card__header) {
  background: rgba(11, 21, 48, 0.5);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #fff;
}
.product-detail-container :deep(.el-card__body) { color: #cbd5e1; }

/* 主图 */
.product-detail-container .main-image {
  background: #0a0e27 !important;
  border-radius: 12px !important;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.product-detail-container .image-error {
  background: linear-gradient(135deg, #0a0e27 0%, #0b1530 100%) !important;
  color: #64748b !important;
}
.product-detail-container .image-error .el-icon { color: #4ecdc4; opacity: .7; }

/* 文字主色 */
.product-detail-container .product-title,
.product-detail-container .card-header,
.product-detail-container .after-sales-item h4,
.product-detail-container .section-title,
.product-detail-container .product-description h3,
.product-detail-container .username,
.product-detail-container .comment-username,
.product-detail-container .similar-product-title,
.product-detail-container .quantity-label {
  color: #fff !important;
}
.product-detail-container .feature-item,
.product-detail-container .product-description p,
.product-detail-container .review-content,
.product-detail-container .reply-content,
.product-detail-container .after-sales-item p,
.product-detail-container .star-label {
  color: #cbd5e1 !important;
}
.product-detail-container .review-time,
.product-detail-container .total-reviews,
.product-detail-container .stock-info,
.product-detail-container .product-meta,
.product-detail-container .meta-item,
.product-detail-container .price-label,
.product-detail-container .comment-time,
.product-detail-container .similar-product-sales,
.product-detail-container .reply-time,
.product-detail-container .distribution-item .count {
  color: #94a3b8 !important;
}

/* 价格 · 橙金 */
.product-detail-container .product-price,
.product-detail-container .similar-product-price {
  color: #ff6b35 !important;
  text-shadow: 0 0 14px rgba(255, 107, 53, 0.3);
}
.product-detail-container .rating-value { color: #ffd166 !important; }

/* 说明/评论内 card 背景 */
.product-detail-container .product-description,
.product-detail-container .review-stats,
.product-detail-container .after-sales-item,
.product-detail-container .merchant-reply {
  background: rgba(11, 21, 48, 0.5) !important;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}

/* 分隔线 */
.product-detail-container .buy-options,
.product-detail-container .review-item,
.product-detail-container .comment-item {
  border-color: rgba(255, 255, 255, 0.08) !important;
}
.product-detail-container .section-title {
  border-bottom-color: #4ecdc4 !important;
}

/* Tabs 深色 */
.product-detail-container :deep(.el-tabs__item) {
  color: #cbd5e1 !important;
  letter-spacing: 2px;
  &:hover { color: #4ecdc4 !important; }
  &.is-active { color: #4ecdc4 !important; }
}
.product-detail-container :deep(.el-tabs__active-bar) { background: #4ecdc4 !important; }
.product-detail-container :deep(.el-tabs__nav-wrap::after) { background: rgba(255,255,255,0.08) !important; }

/* InputNumber 深色 */
.product-detail-container :deep(.el-input-number) {
  .el-input__wrapper {
    background: rgba(11, 21, 48, 0.7) !important;
    box-shadow: 0 0 0 1px rgba(255,255,255,0.08) inset !important;
  }
  .el-input__inner { color: #fff; }
  .el-input-number__decrease, .el-input-number__increase {
    background: rgba(17, 40, 88, 0.7); color: #cbd5e1;
    border-color: rgba(255,255,255,0.08);
    &:hover { color: #4ecdc4; }
  }
}

/* 三大动作按钮 */
.product-detail-container :deep(.buy-now-btn) {
  background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%) !important;
  border: none !important;
  color: #fff !important;
  font-weight: 700;
  letter-spacing: 2px;
  box-shadow: 0 8px 22px rgba(255, 107, 53, 0.35);
  &:hover { transform: translateY(-1px); }
}
.product-detail-container :deep(.add-to-cart-btn) {
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%) !important;
  border: none !important;
  color: #0b1530 !important;
  font-weight: 700;
  letter-spacing: 2px;
  box-shadow: 0 8px 22px rgba(78, 205, 196, 0.3);
  &:hover { transform: translateY(-1px); }
}
.product-detail-container :deep(.favorite-btn) {
  background: rgba(17, 40, 88, 0.7) !important;
  border: 1px solid rgba(255, 209, 102, 0.4) !important;
  color: #ffd166 !important;
  font-weight: 600;
  &:hover { background: rgba(255, 209, 102, 0.12) !important; }
}

/* 销量标签 */
.product-detail-container :deep(.sales-tag.el-tag--danger) {
  background: linear-gradient(135deg, #ff6b35, #ffd166);
  color: #1a1a1a; border: none; font-weight: 700;
}
.product-detail-container :deep(.sales-tag.el-tag--info) {
  background: rgba(78, 205, 196, 0.18);
  color: #4ecdc4; border: 1px solid rgba(78, 205, 196, 0.35);
}

/* 进度条（评分分布）*/
.product-detail-container :deep(.el-progress-bar__outer) {
  background-color: rgba(255, 255, 255, 0.06) !important;
}
.product-detail-container :deep(.el-progress-bar__inner) {
  background: linear-gradient(90deg, #ff6b35, #ffd166) !important;
}
.product-detail-container :deep(.el-progress__text) { color: #94a3b8 !important; }

/* Rate（评分星星）*/
.product-detail-container :deep(.el-rate__icon) { color: #475569; }
.product-detail-container :deep(.el-rate__icon.is-active) { color: #ffd166; }

/* 类似商品卡片 */
.product-detail-container :deep(.similar-product-item) {
  background: rgba(11, 21, 48, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 12px;
  transition: all .3s ease;
  &:hover {
    border-color: rgba(78, 205, 196, 0.3);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.4);
  }
}
.product-detail-container .similar-product-image {
  background: #0a0e27;
  border-radius: 10px;
}

/* 评论 el-avatar 默认色 */
.product-detail-container :deep(.el-avatar) {
  background: linear-gradient(135deg, #4ecdc4, #a78bfa) !important;
  color: #0b1530 !important;
  font-weight: 700;
}

/* 分页（评论区）*/
.product-detail-container :deep(.el-pagination) {
  color: #cbd5e1;
  .btn-prev, .btn-next { background: rgba(17, 40, 88, 0.5); color: #cbd5e1; }
  .el-pager li {
    background: rgba(17, 40, 88, 0.5); color: #cbd5e1;
    &.is-active {
      background: linear-gradient(135deg, #4ecdc4, #7ee8df);
      color: #0b1530; font-weight: 700;
    }
  }
}

/* Skeleton 骨架屏适配 */
.product-detail-container :deep(.el-skeleton__item) {
  background: linear-gradient(90deg, rgba(17,40,88,0.3) 25%, rgba(78,205,196,0.12) 37%, rgba(17,40,88,0.3) 63%) !important;
}

/* Empty 占位 */
.product-detail-container :deep(.el-empty__description p) { color: #94a3b8; }

/* el-descriptions（购买须知） */
.product-detail-container :deep(.el-descriptions__body) {
  background: transparent !important;
}
.product-detail-container :deep(.el-descriptions__table),
.product-detail-container :deep(.el-descriptions__table th),
.product-detail-container :deep(.el-descriptions__table td) {
  background: transparent !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}
.product-detail-container :deep(.el-descriptions__label),
.product-detail-container :deep(.el-descriptions__label.is-bordered-label) {
  background: rgba(11, 21, 48, 0.6) !important;
  color: #4ecdc4 !important;
  font-weight: 600;
  letter-spacing: 2px;
  border-color: rgba(255, 255, 255, 0.08) !important;
}
.product-detail-container :deep(.el-descriptions__content),
.product-detail-container :deep(.el-descriptions__content.is-bordered-content) {
  background: rgba(17, 40, 88, 0.35) !important;
  color: #cbd5e1 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}
/* ========== 深色主题结束 ========== */

.product-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 固定内容区域样式 */
.product-fixed-content {
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.fixed-content-card {
  border-radius: 8px;
  margin-bottom: 20px;
}

.card-header {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

/* 商品特点样式 */
.features-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: #606266;
}

.feature-icon {
  color: #67c23a;
  font-size: 18px;
}

/* 购买须知样式 */
.purchase-notes {
  margin-top: 10px;
}

/* 售后服务样式 */
.after-sales {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 10px;
}

.after-sales-item {
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.after-sales-item h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.after-sales-item p {
  margin: 0;
  color: #606266;
  line-height: 1.5;
}

/* 评价区域样式 */
.review-stats {
  display: flex;
  gap: 30px;
  margin-bottom: 20px;
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.stats-overview {
  flex: 0 0 200px;
}

.stats-rating {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.rating-value {
  font-size: 36px;
  font-weight: bold;
  color: #ff9900;
}

.total-reviews {
  color: #909399;
  font-size: 14px;
}

.rating-distribution {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.star-label {
  width: 40px;
  font-size: 14px;
  color: #606266;
}

.distribution-item .el-progress {
  flex: 1;
}

.distribution-item .count {
  width: 30px;
  text-align: right;
  font-size: 14px;
  color: #909399;
}

.review-filters {
  margin-bottom: 20px;
}

.review-list {
  min-height: 200px;
}

.no-reviews {
  padding: 40px 0;
}

.review-item {
  padding: 20px 0;
  border-bottom: 1px solid #ebeef5;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.review-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-weight: 500;
  color: #303133;
}

.review-time {
  font-size: 12px;
  color: #909399;
}

.review-content {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 12px;
}

.review-images {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.review-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  cursor: pointer;
}

.merchant-reply {
  background-color: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  margin-top: 12px;
}

.reply-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.reply-time {
  font-size: 12px;
  color: #909399;
}

.reply-content {
  color: #606266;
  font-size: 14px;
  line-height: 1.5;
}

.review-pagination {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.loading-container {
  padding: 20px;
}

.product-detail {
  margin-bottom: 40px;
}

.product-basic {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 40px;
  margin-bottom: 40px;
  padding: 20px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.product-images {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.main-image {
  width: 100%;
  height: 400px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.image-error {
  width: 100%;
  height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
  gap: 10px;
}

.image-error .el-icon {
  font-size: 48px;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.product-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  line-height: 1.3;
}

.product-price-section {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-label {
  font-size: 16px;
  color: #606266;
}

.product-price {
  color: #f56c6c;
  font-weight: bold;
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 18px;
}

.price-value {
  font-size: 32px;
}

.sales-tag {
  margin-left: 10px;
}

.product-meta {
  display: flex;
  gap: 20px;
  color: #909399;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.product-description {
  padding: 15px;
  background-color: #fafafa;
  border-radius: 4px;
}

.product-description h3 {
  margin-top: 0;
  font-size: 16px;
  color: #303133;
}

.product-description p {
  margin-bottom: 0;
  color: #606266;
  line-height: 1.6;
}

.buy-options {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.quantity-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.quantity-label {
  font-size: 16px;
  color: #303133;
}

.stock-info {
  color: #909399;
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 15px;
}

.buy-now-btn, .add-to-cart-btn {
  flex: 1;
  max-width: 200px;
}

.product-detail-section {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.detail-tabs {
  margin-top: 20px;
}

.detail-content {
  padding: 20px 0;
  color: #303133;
  line-height: 1.8;
}

.specs-content {
  padding: 20px 0;
}

.comments-content {
  padding: 20px 0;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.comment-item {
  padding: 15px;
  border-bottom: 1px solid #ebeef5;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.comment-avatar {
  background-color: #409eff;
}

.comment-meta {
  flex: 1;
}

.comment-username {
  font-weight: bold;
  margin-bottom: 5px;
}

.comment-time {
  font-size: 12px;
  color: #909399;
}

.no-product {
  text-align: center;
  padding: 60px 20px;
}

.similar-products {
  margin-top: 40px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.section-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #409eff;
  display: inline-block;
}

.similar-products-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
}

.similar-product-item {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.similar-product-item:hover {
  transform: translateY(-5px);
}

.similar-product-image {
  height: 180px;
  overflow: hidden;
  margin-bottom: 10px;
  border-radius: 4px;
}

.similar-product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.similar-product-item:hover .similar-product-image img {
  transform: scale(1.05);
}

.similar-product-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.similar-product-title {
  font-weight: bold;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.similar-product-price {
  color: #f56c6c;
  font-weight: bold;
}

.similar-product-sales {
  font-size: 12px;
  color: #909399;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .product-basic {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .product-images {
    justify-content: center;
  }
  
  .main-image {
    height: 300px;
  }
}

@media (max-width: 768px) {
  .product-detail-container {
    padding: 10px;
  }
  
  .product-title {
    font-size: 20px;
  }
  
  .price-value {
    font-size: 24px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .buy-now-btn, .add-to-cart-btn {
    max-width: none;
  }
  
  .similar-products-list {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 15px;
  }
}
</style>