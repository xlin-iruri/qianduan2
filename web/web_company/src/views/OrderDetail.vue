<!-- 订单详情页面 -->
<template>
  <div class="order-detail-container">
    <el-page-header content="订单详情" @back="handleBack">
      <template #title>
        航模交易平台
      </template>
    </el-page-header>
    
    <div class="order-detail-card">
      <div class="section">
        <div class="section-title">订单信息</div>
        <div class="section-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">订单号</span>
              <span class="info-value">{{ orderInfo.orderNumber }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">订单状态</span>
              <el-tag :type="getStatusType(orderInfo.status)" size="small">{{ getStatusText(orderInfo.status) }}</el-tag>
            </div>
            <div class="info-item">
              <span class="info-label">创建时间</span>
              <span class="info-value">{{ formatDate(orderInfo.createTime) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.paymentTime">
              <span class="info-label">支付时间</span>
              <span class="info-value">{{ formatDate(orderInfo.paymentTime) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.shippingTime">
              <span class="info-label">发货时间</span>
              <span class="info-value">{{ formatDate(orderInfo.shippingTime) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.completeTime">
              <span class="info-label">完成时间</span>
              <span class="info-value">{{ formatDate(orderInfo.completeTime) }}</span>
            </div>
            <div class="info-item" v-if="orderInfo.refundStatus && orderInfo.refundStatus !== 0">
              <span class="info-label">退款状态</span>
              <el-tag :type="getRefundStatusType(orderInfo.refundStatus)" size="small">{{ getRefundStatusText(orderInfo.refundStatus) }}</el-tag>
            </div>
          </div>
        </div>
      </div>
      
      <div class="section" v-if="orderInfo.address">
        <div class="section-title">收货信息</div>
        <div class="section-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">收货人</span>
              <span class="info-value">{{ orderInfo.address.recipient }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">联系电话</span>
              <span class="info-value">{{ orderInfo.address.phone }}</span>
            </div>
            <div class="info-item full-width">
              <span class="info-label">收货地址</span>
              <span class="info-value">{{ orderInfo.address.province }}{{ orderInfo.address.city }}{{ orderInfo.address.district }}{{ orderInfo.address.detail }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="section" v-if="orderInfo.logistics && orderInfo.logistics.trackingNumber">
        <div class="section-title">
          <span>物流信息</span>
          <el-button type="primary" size="small" text @click="queryLogistics" :loading="logisticsLoading">
            刷新
          </el-button>
        </div>
        <div class="section-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">物流公司</span>
              <span class="info-value">{{ orderInfo.logistics.company }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">物流单号</span>
              <span class="info-value">{{ orderInfo.logistics.trackingNumber }}</span>
              <el-button type="primary" link size="small" @click="copyTrackingNumber">复制</el-button>
            </div>
          </div>
          
          <div class="logistics-traces" v-if="logisticsTraces.length > 0">
            <el-timeline>
              <el-timeline-item
                v-for="(trace, index) in logisticsTraces"
                :key="index"
                :timestamp="formatDate(trace.time)"
                placement="top"
                :type="index === 0 ? 'primary' : 'info'"
                size="small"
              >
                {{ trace.status }}
              </el-timeline-item>
            </el-timeline>
          </div>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">商品信息</div>
        <div class="section-content">
          <div v-for="(product, index) in orderInfo.products" :key="index" class="product-item">
            <img class="product-image" :src="`http://localhost:3005${product.image}`" alt="商品图片" />
            <div class="product-info">
              <div class="product-name">{{ product.name }}</div>
              <div class="product-meta">
                <span class="product-price">¥{{ product.price.toFixed(2) }}</span>
                <span class="product-quantity">× {{ product.quantity }}</span>
              </div>
            </div>
            <div class="product-subtotal">
              ¥{{ (product.price * product.quantity).toFixed(2) }}
            </div>
            <el-button 
              v-if="orderInfo.status === 3" 
              type="primary" 
              size="small"
              @click="openReviewDialog(product)"
              :disabled="product.reviewed"
            >
              {{ product.reviewed ? '已评价' : '评价' }}
            </el-button>
          </div>
          
          <div class="order-amount">
            <div class="amount-row">
              <span>商品总价</span>
              <span>¥{{ orderInfo.totalAmount?.toFixed(2) }}</span>
            </div>
            <div class="amount-row">
              <span>运费</span>
              <span class="free-shipping">包邮</span>
            </div>
            <div class="amount-row total">
              <span>实付金额</span>
              <span class="total-price">¥{{ orderInfo.totalAmount?.toFixed(2) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="order-actions" v-if="orderInfo.status === 0 || orderInfo.status === 2 || canApplyRefund">
      <el-button 
        v-if="orderInfo.status === 0" 
        type="primary" 
        size="large"
        @click="handlePay"
      >
        立即支付
      </el-button>
      <el-button 
        v-if="orderInfo.status === 2" 
        type="success" 
        size="large"
        @click="handleConfirmReceipt"
      >
        确认收货
      </el-button>
      <el-button 
        v-if="orderInfo.status === 0" 
        type="danger"
        size="large"
        @click="handleCancel"
      >
        取消订单
      </el-button>
      <el-button 
        v-if="canApplyRefund" 
        type="warning"
        size="large"
        @click="openRefundDialog"
      >
        申请退款
      </el-button>
    </div>
    
    <el-dialog v-model="refundDialogVisible" title="申请退款" width="500px">
      <el-form :model="refundForm" label-width="100px">
        <el-form-item label="退款金额">
          <span class="refund-amount">¥{{ orderInfo.totalAmount?.toFixed(2) }}</span>
        </el-form-item>
        <el-form-item label="退款原因">
          <el-select v-model="refundForm.refundReason" placeholder="请选择退款原因" style="width: 100%">
            <el-option label="不想要了" value="不想要了" />
            <el-option label="商品信息描述不符" value="商品信息描述不符" />
            <el-option label="商品质量问题" value="商品质量问题" />
            <el-option label="商品损坏" value="商品损坏" />
            <el-option label="其他原因" value="其他原因" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注说明" v-if="refundForm.refundReason === '其他原因'">
          <el-input
            v-model="refundForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请详细说明退款原因"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="refundDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitRefund" :loading="refundSubmitting">
            提交申请
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog v-model="reviewDialogVisible" title="商品评价" width="500px">
      <el-form :model="reviewForm" label-width="80px">
        <el-form-item label="评分">
          <el-rate v-model="reviewForm.rating" show-text :texts="['很差', '较差', '一般', '较好', '很好']" />
        </el-form-item>
        <el-form-item label="评价内容">
          <el-input
            v-model="reviewForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入评价内容（最多500字）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="上传图片">
          <el-upload
            action="http://localhost:3005/webapi/review/upload"
            :headers="uploadHeaders"
            :on-success="handleUploadSuccess"
            :on-remove="handleUploadRemove"
            :file-list="fileList"
            list-type="picture-card"
            :limit="5"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="匿名评价">
          <el-switch v-model="reviewForm.isAnonymous" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReview" :loading="reviewSubmitting">
            提交评价
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import service from '../util/axios.config'

const route = useRoute()
const router = useRouter()
const orderId = route.params.id

const orderInfo = ref({
  orderNumber: '',
  status: 0,
  createTime: new Date(),
  paymentTime: null,
  shippingTime: null,
  completeTime: null,
  address: {
    recipient: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: ''
  },
  products: [],
  totalAmount: 0
})

const reviewDialogVisible = ref(false)
const reviewSubmitting = ref(false)
const currentProduct = ref(null)
const reviewForm = ref({
  rating: 5,
  content: '',
  images: [],
  isAnonymous: false
})
const fileList = ref([])

const refundDialogVisible = ref(false)
const refundSubmitting = ref(false)
const refundForm = ref({
  refundReason: '',
  remark: ''
})

const logisticsLoading = ref(false)
const logisticsTraces = ref([])

const canApplyRefund = computed(() => {
  return [1, 2, 3].includes(orderInfo.value.status) && 
         orderInfo.value.paymentStatus === 1 && 
         (!orderInfo.value.refundStatus || orderInfo.value.refundStatus === 0)
})

const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return {
    Authorization: `Bearer ${token}`
  }
})

onMounted(async () => {
  await getOrderDetail()
  if (orderInfo.value.logistics && orderInfo.value.logistics.trackingNumber) {
    await queryLogistics()
  }
})

const getOrderDetail = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.get(`/webapi/order/detail/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      orderInfo.value = response.data
      if (orderInfo.value.logistics && orderInfo.value.logistics.trackingNumber) {
        await queryLogistics()
      }
    } else {
      ElMessage.error('获取订单详情失败')
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单详情失败，请检查网络')
  }
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const getStatusText = (status) => {
  const statusMap = {
    0: '待支付',
    1: '待发货',
    2: '待收货',
    3: '已完成',
    4: '已取消'
  }
  return statusMap[status] || '未知状态'
}

const getStatusType = (status) => {
  const typeMap = {
    0: 'warning',
    1: 'info',
    2: 'primary',
    3: 'success',
    4: 'danger'
  }
  return typeMap[status] || 'info'
}

const getRefundStatusText = (status) => {
  const statusMap = {
    0: '无退款',
    1: '退款申请中',
    2: '退款成功',
    3: '退款失败'
  }
  return statusMap[status] || '未知状态'
}

const getRefundStatusType = (status) => {
  const typeMap = {
    0: 'info',
    1: 'warning',
    2: 'success',
    3: 'danger'
  }
  return typeMap[status] || 'info'
}

const handleBack = () => {
  router.push('/profile?tab=orderHistory')
}

const queryLogistics = async () => {
  if (!orderInfo.value.logistics || !orderInfo.value.logistics.trackingNumber) {
    return
  }
  
  logisticsLoading.value = true
  
  try {
    const token = localStorage.getItem('token')
    const response = await service.get(`/webapi/logistics/query/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      logisticsTraces.value = response.data.traces || []
      if (response.data.company) {
        orderInfo.value.logistics.company = response.data.company
      }
    } else {
      console.error('查询物流失败:', response.error)
    }
  } catch (error) {
    console.error('查询物流失败:', error)
  } finally {
    logisticsLoading.value = false
  }
}

const copyTrackingNumber = () => {
  if (orderInfo.value.logistics && orderInfo.value.logistics.trackingNumber) {
    navigator.clipboard.writeText(orderInfo.value.logistics.trackingNumber)
      .then(() => {
        ElMessage.success('物流单号已复制')
      })
      .catch(() => {
        ElMessage.error('复制失败')
      })
  }
}

const handlePay = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.post('/webapi/order/pay', {
      orderId: orderId
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('支付成功')
      orderInfo.value.status = 1
      orderInfo.value.paymentTime = new Date()
    } else {
      ElMessage.error('支付失败')
    }
  } catch (error) {
    console.error('支付失败:', error)
    ElMessage.error('支付失败，请检查网络')
  }
}

const handleConfirmReceipt = async () => {
  try {
    await ElMessageBox.confirm('确认已收到商品吗？', '确认收货', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.post('/webapi/order/confirm', {
      orderId: orderId
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('确认收货成功')
      orderInfo.value.status = 3
      orderInfo.value.completeTime = new Date()
    } else {
      ElMessage.error('确认收货失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('确认收货失败:', error)
      ElMessage.error('确认收货失败，请检查网络')
    }
  }
}

const handleCancel = async () => {
  try {
    await ElMessageBox.confirm('确定要取消订单吗？', '取消订单', {
      confirmButtonText: '确认取消',
      cancelButtonText: '返回',
      type: 'warning'
    })
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.post('/webapi/order/cancel', {
      orderId: orderId
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('订单取消成功')
      orderInfo.value.status = 4
    } else {
      ElMessage.error('取消订单失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消订单失败:', error)
      ElMessage.error('取消订单失败，请检查网络')
    }
  }
}

const openRefundDialog = () => {
  refundForm.value = {
    refundReason: '',
    remark: ''
  }
  refundDialogVisible.value = true
}

const submitRefund = async () => {
  if (!refundForm.value.refundReason) {
    ElMessage.warning('请选择退款原因')
    return
  }
  
  if (refundForm.value.refundReason === '其他原因' && !refundForm.value.remark.trim()) {
    ElMessage.warning('请填写备注说明')
    return
  }
  
  refundSubmitting.value = true
  
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const refundReason = refundForm.value.refundReason === '其他原因' 
      ? refundForm.value.remark 
      : refundForm.value.refundReason
    
    const response = await service.post('/webapi/order/refund/apply', {
      orderId: orderId,
      refundReason: refundReason
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('退款申请已提交，请等待审核')
      refundDialogVisible.value = false
      orderInfo.value.refundStatus = 1
      orderInfo.value.refundReason = refundReason
      orderInfo.value.refundAmount = orderInfo.value.totalAmount
    } else {
      ElMessage.error(response.error || '退款申请失败')
    }
  } catch (error) {
    console.error('退款申请失败:', error)
    ElMessage.error('退款申请失败，请检查网络')
  } finally {
    refundSubmitting.value = false
  }
}

const openReviewDialog = async (product) => {
  currentProduct.value = product
  
  try {
    const token = localStorage.getItem('token')
    const res = await service.get('/webapi/review/check', {
      params: {
        orderId: orderId,
        productId: product.productId
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK' && res.data.reviewed) {
      ElMessage.info('您已评价过该商品')
      product.reviewed = true
      return
    }
  } catch (error) {
    console.error('检查评价状态失败:', error)
  }
  
  reviewForm.value = {
    rating: 5,
    content: '',
    images: [],
    isAnonymous: false
  }
  fileList.value = []
  reviewDialogVisible.value = true
}

const handleUploadSuccess = (response, file) => {
  if (response.ActionType === 'OK') {
    reviewForm.value.images.push(response.data.url)
    ElMessage.success('图片上传成功')
  } else {
    ElMessage.error('图片上传失败')
  }
}

const handleUploadRemove = (file) => {
  const index = reviewForm.value.images.findIndex(img => img === file.response?.data?.url)
  if (index > -1) {
    reviewForm.value.images.splice(index, 1)
  }
}

const submitReview = async () => {
  if (!reviewForm.value.content.trim()) {
    ElMessage.warning('请输入评价内容')
    return
  }
  
  if (reviewForm.value.content.length < 10) {
    ElMessage.warning('评价内容至少10个字')
    return
  }
  
  reviewSubmitting.value = true
  
  try {
    const token = localStorage.getItem('token')
    const res = await service.post('/webapi/review/add', {
      orderId: orderId,
      productId: currentProduct.value.productId,
      rating: reviewForm.value.rating,
      content: reviewForm.value.content,
      images: reviewForm.value.images,
      isAnonymous: reviewForm.value.isAnonymous
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success('评价成功')
      reviewDialogVisible.value = false
      currentProduct.value.reviewed = true
    } else {
      ElMessage.error(res.message || '评价失败')
    }
  } catch (error) {
    console.error('提交评价失败:', error)
    ElMessage.error('提交评价失败')
  } finally {
    reviewSubmitting.value = false
  }
}
</script>

<style scoped lang="scss">
/* ========== 深色航天主题 · 覆盖 ========== */
.order-detail-container {
  min-height: 100vh !important;
  background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed !important;
  padding: 48px 24px !important;
  max-width: none !important;
  color: #fff !important;
}
.order-detail-container > * { max-width: 960px; margin-left: auto; margin-right: auto; }

.order-detail-container .order-detail-card,
.order-detail-container :deep(.el-card) {
  background: rgba(17, 40, 88, 0.6) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.06) !important;
  border-radius: 18px !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35) !important;
  color: #cbd5e1;
}

.order-detail-container .section {
  border-bottom-color: rgba(255, 255, 255, 0.08) !important;
  &:last-child { border-bottom: none; }
}

/* 文字色阶 */
.order-detail-container h1,
.order-detail-container h2,
.order-detail-container h3,
.order-detail-container h4,
.order-detail-container .section-title,
.order-detail-container .card-header,
.order-detail-container .product-name,
.order-detail-container .info-label {
  color: #fff !important;
}
.order-detail-container .section-title {
  letter-spacing: 2px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(78, 205, 196, 0.3);
  display: inline-block;
}
.order-detail-container .info-value,
.order-detail-container .info-item,
.order-detail-container p,
.order-detail-container span,
.order-detail-container .product-desc,
.order-detail-container .logistics-item {
  color: #cbd5e1 !important;
}
.order-detail-container .info-label {
  color: #94a3b8 !important;
  letter-spacing: 2px;
}

/* 价格金色/橙色 */
.order-detail-container .price,
.order-detail-container .product-price,
.order-detail-container .total-price,
.order-detail-container .amount,
.order-detail-container [class*="price"] {
  color: #ff6b35 !important;
  text-shadow: 0 0 10px rgba(255, 107, 53, 0.25);
}

/* 订单状态标签 */
.order-detail-container :deep(.el-tag) {
  border: 1px solid rgba(78, 205, 196, 0.3);
  background: rgba(78, 205, 196, 0.12);
  color: #4ecdc4;
  letter-spacing: 2px;
  font-weight: 600;
  &.el-tag--success, &.el-tag--warning, &.el-tag--info, &.el-tag--danger {
    background: rgba(78, 205, 196, 0.12);
    color: #4ecdc4;
    border-color: rgba(78, 205, 196, 0.35);
  }
  &.el-tag--warning { background: rgba(255, 209, 102, 0.12); color: #ffd166; border-color: rgba(255, 209, 102, 0.35); }
  &.el-tag--danger { background: rgba(255, 107, 53, 0.12); color: #ff6b35; border-color: rgba(255, 107, 53, 0.35); }
}

/* 面包屑 */
.order-detail-container :deep(.el-breadcrumb__inner),
.order-detail-container :deep(.el-breadcrumb__inner a) {
  color: #94a3b8 !important;
  &:hover { color: #4ecdc4 !important; }
}
.order-detail-container :deep(.el-breadcrumb__separator) { color: #475569 !important; }

/* 时间线（物流）*/
.order-detail-container :deep(.el-timeline-item__node) {
  background-color: #4ecdc4 !important;
  border-color: #4ecdc4 !important;
}
.order-detail-container :deep(.el-timeline-item__tail) {
  border-left-color: rgba(78, 205, 196, 0.3) !important;
}
.order-detail-container :deep(.el-timeline-item__timestamp) { color: #94a3b8 !important; }
.order-detail-container :deep(.el-timeline-item__content) { color: #cbd5e1 !important; }

/* Steps（订单进度）*/
.order-detail-container :deep(.el-step__title) { color: #94a3b8 !important; }
.order-detail-container :deep(.el-step__title.is-process),
.order-detail-container :deep(.el-step__title.is-success) { color: #4ecdc4 !important; font-weight: 600; }
.order-detail-container :deep(.el-step__line) { background-color: rgba(255, 255, 255, 0.08) !important; }
.order-detail-container :deep(.el-step__line-inner) { background: linear-gradient(90deg, #4ecdc4, #7ee8df) !important; }
.order-detail-container :deep(.el-step__icon.is-text),
.order-detail-container :deep(.el-step__icon) {
  background: rgba(17, 40, 88, 0.6);
  border-color: rgba(255, 255, 255, 0.2);
  color: #94a3b8;
  &.is-process, &.is-success {
    background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
    border-color: #4ecdc4 !important;
    color: #0b1530 !important;
  }
}

/* 商品列表行 */
.order-detail-container .product-item,
.order-detail-container .order-product-item {
  background: rgba(11, 21, 48, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
}
.order-detail-container :deep(.el-image) {
  background: #0a0e27;
  border-radius: 8px;
}

/* 按钮 */
.order-detail-container :deep(.el-button--primary),
.order-detail-container :deep(.el-button--success) {
  background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%) !important;
  border: none !important;
  color: #fff !important;
  font-weight: 700;
  letter-spacing: 2px;
  box-shadow: 0 8px 20px rgba(255, 107, 53, 0.3);
  &:hover { transform: translateY(-1px); }
}
.order-detail-container :deep(.el-button--default) {
  background: rgba(11, 21, 48, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  color: #cbd5e1 !important;
  letter-spacing: 1px;
  &:hover { border-color: rgba(78, 205, 196, 0.4) !important; color: #4ecdc4 !important; }
}
.order-detail-container :deep(.el-button--danger) {
  background: transparent !important;
  border: 1px solid rgba(255, 107, 53, 0.4) !important;
  color: #ff6b35 !important;
  &:hover { background: rgba(255, 107, 53, 0.12) !important; }
}

/* 评分 · 评价相关 */
.order-detail-container :deep(.el-rate__icon) { color: #475569; }
.order-detail-container :deep(.el-rate__icon.is-active) { color: #ffd166; }
.order-detail-container :deep(.el-textarea__inner),
.order-detail-container :deep(.el-input__wrapper) {
  background: rgba(11, 21, 48, 0.7) !important;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1) inset !important;
  color: #fff !important;
}
.order-detail-container :deep(.el-input__inner) { color: #fff !important; }

/* Skeleton 骨架屏 */
.order-detail-container :deep(.el-skeleton__item) {
  background: linear-gradient(90deg, rgba(17,40,88,0.3) 25%, rgba(78,205,196,0.12) 37%, rgba(17,40,88,0.3) 63%) !important;
}

/* Empty 占位 */
.order-detail-container :deep(.el-empty__description p) { color: #94a3b8; }

/* 弹窗 overlay */
.order-detail-container :deep(.el-overlay) { background: rgba(5, 10, 25, 0.75); }
/* ========== 深色主题结束 ========== */

.order-detail-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.order-detail-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  margin-top: 20px;
  overflow: hidden;
}

.section {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-content {
  color: #606266;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-item.full-width {
  grid-column: span 2;
}

.info-label {
  color: #909399;
  font-size: 14px;
  min-width: 70px;
}

.info-value {
  color: #303133;
  font-size: 14px;
}

.logistics-traces {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed #e8e8e8;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f5f5f5;
}

.product-item:last-of-type {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
  margin-right: 16px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #fff;
  margin-bottom: 8px;
  font-weight: 500;
}

.product-meta {
  display: flex;
  gap: 16px;
}

.product-price {
  color: #ff6b35;
  font-size: 14px;
  font-weight: 600;
  text-shadow: 0 0 8px rgba(255, 107, 53, 0.25);
}

.product-quantity {
  color: #94a3b8;
  font-size: 13px;
}

.product-subtotal {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  margin-right: 16px;
}

.order-amount {
  background: linear-gradient(180deg, rgba(11, 21, 48, 0.6) 0%, rgba(17, 40, 88, 0.4) 100%);
  border: 1px solid rgba(78, 205, 196, 0.18);
  border-radius: 12px;
  padding: 18px 20px;
  margin-top: 18px;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  padding: 9px 0;
  font-size: 14px;
  color: #cbd5e1;
}

.amount-row.total {
  border-top: 1px dashed rgba(78, 205, 196, 0.25);
  margin-top: 8px;
  padding-top: 16px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
}

.total-price {
  color: #ff6b35;
  font-size: 20px;
  font-weight: 700;
  text-shadow: 0 0 12px rgba(255, 107, 53, 0.35);
}

.free-shipping {
  color: #4ecdc4;
  font-weight: 500;
}

.order-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
  padding: 24px;
  background: rgba(17, 40, 88, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 18px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(10px);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.refund-amount {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

@media (max-width: 768px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .info-item.full-width {
    grid-column: span 1;
  }
  
  .product-item {
    flex-wrap: wrap;
  }
  
  .order-actions {
    flex-wrap: wrap;
  }
}
</style>
