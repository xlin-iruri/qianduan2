<!-- 订单页面 -->
<template>
  <div class="order-container">
    <!-- 订单标题、返回按钮和倒计时 -->
    <div class="order-header">
      <div class="header-left">
        <el-button type="text" icon="el-icon-back" @click="handleBack">返回购物车</el-button>
        <h2>确认订单</h2>
      </div>
      <div class="countdown-info">
        <i class="el-icon-alarm-clock"></i>
        <span class="countdown-text">支付剩余时间: <span class="countdown-time">{{ formattedCountdown }}</span></span>
      </div>
    </div>
    
    <!-- 订单号 -->
    <div class="order-number-section">
      <span class="order-number-label">订单号: </span>
      <span class="order-number-value">{{ orderNumber || '生成中...' }}</span>
    </div>
    
    <!-- 收货地址 -->
    <div class="order-section">
      <h3>收货地址</h3>
      <div v-if="addresses.length === 0" class="no-address">
        <el-empty description="暂无收货地址，请添加新地址"></el-empty>
        <el-button type="primary" @click="showAddressForm = true">添加新地址</el-button>
      </div>
      <div v-else class="address-selector">
        <!-- 显示当前选中的地址 -->
        <div class="selected-address" v-if="selectedAddress">
          <div class="address-info">
            <div class="name-phone">{{ selectedAddress.name }} {{ selectedAddress.phone }}</div>
            <div class="address-detail">{{ selectedAddress.province }}{{ selectedAddress.city }}{{ selectedAddress.district }}{{ selectedAddress.street }}</div>
          </div>
          <el-button type="text" @click="showAddressDropdown = !showAddressDropdown" size="small">
            {{ showAddressDropdown ? '收起' : '切换地址' }}
            <i class="el-icon-arrow-down" :class="{ 'el-icon-arrow-up': showAddressDropdown }"></i>
          </el-button>
        </div>
        
        <!-- 下拉地址列表 -->
        <div v-if="showAddressDropdown" class="address-dropdown">
          <div 
            v-for="address in addresses" 
            :key="address.id"
            class="address-dropdown-item"
            :class="{ 'selected': selectedAddress && selectedAddress.id === address.id }"
            @click="selectAddress(address)"
          >
            <div class="address-info">
              <div class="name-phone">{{ address.name }} {{ address.phone }}</div>
              <div class="address-detail">{{ address.province }}{{ address.city }}{{ address.district }}{{ address.street }}</div>
            </div>
            <el-radio :model-value="selectedAddress && selectedAddress.id" :value="address.id"></el-radio>
          </div>
        </div>
        
        <!-- 添加新地址按钮 -->
        <el-button type="primary" @click="showAddressForm = true" size="small" style="margin-top: 10px;">+ 添加新地址</el-button>
      </div>
    </div>
    
    <!-- 商品信息 -->
    <div class="order-section">
      <h3>商品信息</h3>
      <div class="order-items">
        <div v-for="item in orderItems" :key="item.productId" class="order-item">
          <el-image :src="`http://localhost:3005${item.cover}`" fit="cover" style="width: 80px; height: 80px;"></el-image>
          <div class="item-info">
            <div class="item-title">{{ item.title }}</div>
            <div class="item-price">¥{{ item.price }}</div>
            <div class="item-quantity">x{{ item.quantity }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 订单金额 -->
    <div class="order-section">
      <h3>订单金额</h3>
      <div class="order-amount">
        <div class="amount-item">
          <span>商品总价：</span>
          <span>¥{{ totalPrice }}</span>
        </div>
        <div class="amount-item">
          <span>运费：</span>
          <span class="free">包邮</span>
        </div>
        <div class="amount-item total">
          <span>实付金额：</span>
          <span class="price">¥{{ totalPrice }}</span>
        </div>
      </div>
    </div>
    
    <!-- 确认订单按钮 -->
    <div class="submit-order">
      <el-button type="primary" @click="confirmOrder" :disabled="!selectedAddress || !orderNumber" size="large">
        确认订单
      </el-button>
    </div>
    
    <!-- 添加地址弹窗 -->
    <el-dialog
      v-model="showAddressForm"
      title="添加新地址"
      width="600px"
    >
      <el-form :model="newAddress" :rules="addressRules" ref="addressFormRef">
        <el-form-item label="收货人" prop="name">
          <el-input v-model="newAddress.name" placeholder="请输入收货人姓名"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="newAddress.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="所在地区" prop="province">
          <el-cascader
            v-model="addressCascader"
            :options="addressOptions"
            placeholder="请选择省/市/区"
            @change="handleAddressChange"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址" prop="street">
          <el-input v-model="newAddress.street" placeholder="请输入详细地址"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddressForm = false">取消</el-button>
          <el-button type="primary" @click="saveAddress">保存</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 支付确认弹窗 -->
    <el-dialog
      v-model="showPaymentDialog"
      title="确认支付"
      width="400px"
    >
      <div class="payment-dialog-content">
        <div class="payment-amount">
          <span class="amount-label">实付金额：</span>
          <span class="amount-value">¥{{ totalPrice }}</span>
        </div>
        <div class="payment-info">
          <p>您即将支付以上金额，确认支付吗？</p>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showPaymentDialog = false">取消</el-button>
          <el-button type="primary" @click="confirmPayment" :loading="paymentLoading">确认支付</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElTag, ElMessageBox } from 'element-plus'
import axios from '../util/axios.config'

// 获取路由实例
const router = useRouter()
const route = useRoute()

// 响应式数据
const orderItems = ref([])
const addresses = ref([])
const selectedAddress = ref(null)
const showAddressForm = ref(false)
const showAddressDropdown = ref(false)
const newAddress = ref({
  id: Date.now(),
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  street: ''
})
const addressCascader = ref([])
const addressFormRef = ref(null)
const loading = ref(false)
// 支付弹窗相关
const showPaymentDialog = ref(false)
const paymentLoading = ref(false)

// 订单状态
const orderNumber = ref('')
const orderStatus = ref(0) // 0-待支付
const countdown = ref(30 * 60) // 30分钟，单位秒
const countdownTimer = ref(null)

// 地址验证规则
const addressRules = {
  name: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  province: [{ required: true, message: '请选择所在地区', trigger: 'change' }],
  street: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

// 模拟省市区数据
const addressOptions = [
  {
    value: '北京市',
    label: '北京市',
    children: [
      {
        value: '北京市',
        label: '北京市',
        children: [
          { value: '东城区', label: '东城区' },
          { value: '西城区', label: '西城区' },
          { value: '朝阳区', label: '朝阳区' }
        ]
      }
    ]
  },
  {
    value: '上海市',
    label: '上海市',
    children: [
      {
        value: '上海市',
        label: '上海市',
        children: [
          { value: '黄浦区', label: '黄浦区' },
          { value: '徐汇区', label: '徐汇区' },
          { value: '浦东新区', label: '浦东新区' }
        ]
      }
    ]
  }
]

// 页面加载时获取订单数据并生成订单
onMounted(async () => {
  // 登录态前置校验：没 token 直接送回登录页，避免下游接口 401
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning('请先登录后再下单')
    router.push('/login')
    return
  }
  await loadOrderItems()
  await loadAddresses()
  await createOrder()
})

// 加载订单商品
const loadOrderItems = () => {
  // 从URL参数获取商品信息
  const itemsParam = route.query.items
  if (itemsParam) {
    try {
      const cartItems = JSON.parse(itemsParam)
      orderItems.value = cartItems.map(item => {
        return {
          ...item,
          cover: item.cover || item.product?.cover || '',
          title: item.title || item.product?.title || item.productName || '未知商品',
          price: item.price || item.product?.price || 0,
          productId: item.productId || item.product?._id || item._id
        }
      })
    } catch (error) {
      console.error('解析商品信息失败:', error)
      ElMessage.error('解析商品信息失败')
      router.push('/cart')
    }
  } else {
    // 从购物车加载商品
    try {
      const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]')
      orderItems.value = cartItems.map(item => {
        return {
          ...item,
          cover: item.cover || item.product?.cover || '',
          title: item.title || item.product?.title || item.productName || '未知商品',
          price: item.price || item.product?.price || 0,
          productId: item.productId || item.product?._id || item._id
        }
      })
    } catch (error) {
      console.error('加载购物车数据失败:', error)
      ElMessage.error('加载购物车数据失败')
      router.push('/cart')
    }
  }
}

// 加载收货地址
const loadAddresses = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    const response = await axios.post('/webapi/user/getUserInfo', {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (response.ActionType === 'OK') {
      addresses.value = response.data.addresses || []
      // 默认选择第一个地址
      if (addresses.value.length > 0 && !selectedAddress.value) {
        selectedAddress.value = addresses.value[0]
      }
    } else {
      ElMessage.error('加载收货地址失败')
    }
  } catch (error) {
    console.error('加载收货地址失败:', error)
    if (error.response && error.response.status === 401) {
      ElMessage.warning('登录已过期，请重新登录')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error('加载收货地址失败，请检查网络')
    }
  }
}

// 选择地址
const selectAddress = (address) => {
  selectedAddress.value = address
  showAddressDropdown.value = false
}

// 处理省市区选择
const handleAddressChange = (value) => {
  if (value && value.length >= 3) {
    newAddress.value.province = value[0]
    newAddress.value.city = value[1]
    newAddress.value.district = value[2]
  }
}

// 保存新地址
const saveAddress = async () => {
  if (!addressFormRef.value) return
  
  try {
    await addressFormRef.value.validate()
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    // 调用后端API添加地址
    const response = await axios.post('/webapi/user/addAddress', {
      address: {
        ...newAddress.value,
        id: Date.now().toString()
      }
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      // 关闭弹窗
      showAddressForm.value = false
      
      // 重置表单
      newAddress.value = {
        id: Date.now(),
        name: '',
        phone: '',
        province: '',
        city: '',
        district: '',
        street: ''
      }
      addressCascader.value = []
      
      // 重新加载地址列表
      await loadAddresses()
      
      ElMessage.success('地址添加成功')
    } else {
      // 用服务端返回的 error/message 字段展示真实原因，避免笼统提示
      const msg = response?.error || response?.message || '地址添加失败'
      ElMessage.error(msg)
    }
  } catch (error) {
    console.error('保存地址失败:', error)
    // 表单校验抛出的错误（非请求错误）静默忽略，由 element 的 form-item 展示红色提示
    if (error && error.response) {
      if (error.response.status === 401) {
        ElMessage.warning('登录已过期，请重新登录')
        localStorage.removeItem('token')
        router.push('/login')
      } else {
        const serverMsg = error.response.data?.error || error.response.data?.message
        ElMessage.error(serverMsg ? `保存失败：${serverMsg}` : '保存地址失败，请检查网络')
      }
    } else if (error && !error.fields) {
      // 非表单校验的其他错误
      ElMessage.error('保存地址失败，请重试')
    }
  }
}

// 计算总价格
const totalPrice = computed(() => {
  return orderItems.value.reduce((total, item) => {
    return total + (item.price * item.quantity)
  }, 0)
})

// 格式化倒计时
const formattedCountdown = computed(() => {
  const minutes = Math.floor(countdown.value / 60)
  const seconds = countdown.value % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

// 订单状态文本，与后端保持一致
const orderStatusText = computed(() => {
  switch (orderStatus.value) {
    case 0:
      return '待支付'
    case 1:
      return '待发货'
    case 2:
      return '待收货'
    case 3:
      return '已完成'
    case 4:
      return '已取消'
    default:
      return '未知状态'
  }
})

// 进入页面时生成订单
const createOrder = async () => {
  if (orderItems.value.length === 0) {
    ElMessage.warning('没有商品需要结算')
    router.push('/cart')
    return
  }

  loading.value = true
  
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    // 准备订单数据
    const orderData = {
      products: orderItems.value.map(item => ({
        productId: item.productId || item._id,
        quantity: item.quantity
      })),
      address: selectedAddress.value ? {
        name: selectedAddress.value.name,
        phone: selectedAddress.value.phone,
        province: selectedAddress.value.province,
        city: selectedAddress.value.city,
        district: selectedAddress.value.district,
        street: selectedAddress.value.street
      } : null,
      paymentMethod: 1, // 1-微信支付
      remark: ''
    }

    // 调用后端API创建订单
    const response = await axios.post('/webapi/order/create', orderData, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('订单已生成')
      
      // 设置订单信息
      orderNumber.value = response.data.orderNumber
      
      // 启动30分钟倒计时
      startCountdown()
    } else {
      ElMessage.error(response.error || '生成订单失败')
      console.error('生成订单失败:', response)
    }
  } catch (error) {
    console.error('生成订单失败:', error)
    if (error.response && error.response.status === 401) {
      ElMessage.warning('登录已过期，请重新登录')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error('生成订单失败，请检查网络')
    }
  } finally {
    loading.value = false
  }
}

// 启动倒计时
const startCountdown = () => {
  // 清除可能存在的定时器
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }
  
  // 设置定时器，每秒减少1秒
  countdownTimer.value = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      // 倒计时结束，更新订单状态为未支付
      updateOrderStatus()
      // 清除定时器
      clearInterval(countdownTimer.value)
      countdownTimer.value = null
    }
  }, 1000)
}

// 更新订单状态
const updateOrderStatus = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }

    const response = await axios.post('/webapi/order/updateOrderStatus', {
      orderNumber: orderNumber.value,
      orderStatus: 4 // 4 表示已取消
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (response.ActionType === 'OK') {
      // 更新本地订单状态
      orderStatus.value = 4
      ElMessage.info('订单已超时，状态更新为已取消')
    }
  } catch (error) {
    console.error('更新订单状态失败:', error)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
    }
  }
}

// 确认订单
const confirmOrder = async () => {
  if (!selectedAddress.value) {
    ElMessage.error('请选择收货地址')
    return
  }

  if (!orderNumber.value) {
    ElMessage.error('订单未生成，请刷新页面重试')
    return
  }

  loading.value = true
  
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    // 确认订单并显示支付弹窗
    try {
      // 订单已经在页面加载时生成，这里直接显示支付弹窗
      showPaymentDialog.value = true
      console.log('订单已确认，显示支付弹窗')
    } catch (error) {
      console.error('确认订单失败:', error)
      ElMessage.error('确认订单失败，请稍后重试')
    }
  } catch (error) {
    console.error('确认订单失败:', error)
    ElMessage.error('确认订单失败，请检查网络')
  } finally {
    loading.value = false
  }
}

// 确认支付
const confirmPayment = async () => {
  console.log('=== 开始执行confirmPayment函数 ===')
  paymentLoading.value = true
  
  try {
    const token = localStorage.getItem('token')
    console.log('获取到token:', token ? '已获取' : '未获取')
    
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }

    // 前置校验：订单状态（待支付）
    console.log('订单状态:', orderStatus.value)
    if (orderStatus.value !== 0) {
      ElMessage.error('订单状态错误，仅待支付订单可发起支付')
      return
    }

    // 前置校验：金额一致性（这里简化处理，实际应该与后端校验）
    console.log('订单金额:', totalPrice.value)
    if (totalPrice.value <= 0) {
      ElMessage.error('订单金额错误')
      return
    }

    // 生成唯一requestId
    const requestId = `REQ${Date.now()}${Math.floor(Math.random() * 10000)}`
    console.log('生成requestId:', requestId)
    
    console.log('调用后端支付接口，订单号:', orderNumber.value)
    
    // 调用后端支付接口获取支付宝沙箱支付链接
    console.log('开始调用后端支付接口...')
    const response = await axios.post('/webapi/order/pay', {
      orderNumber: orderNumber.value,
      requestId: requestId
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    console.log('收到后端响应:', response)
    
    if (response.ActionType === 'OK') {
      const payUrl = response.data.payUrl
      const timeoutExpress = response.data.timeoutExpress
      const expireTime = response.data.expireTime
      console.log('获取到支付宝沙箱支付链接:', payUrl)
      console.log('支付链接有效期:', timeoutExpress)
      console.log('过期时间:', expireTime)
      
      // 在新窗口中打开支付宝支付页面
      window.open(payUrl, '_blank')
      
      // 展示支付提示
      ElMessage.info({
        message: '支付页面已在新窗口打开，请完成支付',
        duration: 5000,
        showClose: true
      })
      
      // 轮询订单状态接口兜底校验
      startOrderStatusPolling()
    } else {
      console.error('获取支付链接失败:', response.error)
      ElMessage.error('获取支付链接失败，请稍后重试')
    }
  } catch (error) {
    console.error('支付失败:', error)
    if (error.response) {
      console.error('响应状态:', error.response.status)
      console.error('响应数据:', error.response.data)
    }
    if (error.response && error.response.status === 401) {
      ElMessage.warning('登录已过期，请重新登录')
      localStorage.removeItem('token')
      router.push('/login')
    } else {
      ElMessage.error('支付失败，请检查网络')
    }
  } finally {
    paymentLoading.value = false
    console.log('=== confirmPayment函数执行完成 ===')
  }
}

// 轮询订单状态接口兜底校验
const orderStatusPollingTimer = ref(null)
const startOrderStatusPolling = () => {
  // 清除可能存在的定时器
  if (orderStatusPollingTimer.value) {
    clearInterval(orderStatusPollingTimer.value)
  }
  
  console.log('=== 开始轮询订单状态 ===')
  console.log('订单号:', orderNumber.value)
  
  // 每3秒轮询一次订单状态
  orderStatusPollingTimer.value = setInterval(async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        clearInterval(orderStatusPollingTimer.value)
        orderStatusPollingTimer.value = null
        return
      }
      
      // 调用订单状态接口
      const response = await axios.post('/webapi/order/detail', {
        orderNumber: orderNumber.value
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      console.log('轮询订单状态响应:', response)
      
      if (response.ActionType === 'OK') {
        const orderDetail = response.data
        console.log('订单详情:', orderDetail)
        console.log('订单状态:', orderDetail.status)
        
        if (orderDetail.status === 1) {
          // 订单已支付，停止轮询
          console.log('订单已支付，停止轮询')
          clearInterval(orderStatusPollingTimer.value)
          orderStatusPollingTimer.value = null
          
          // 关闭支付确认弹窗
          showPaymentDialog.value = false
          
          // 显示支付成功提示
          ElMessage.success({
            message: `订单 ${orderNumber.value} 支付成功！`,
            duration: 5000,
            showClose: true
          })
          
          // 跳转到航模市场页面
          router.push('/models')
        }
      }
    } catch (error) {
      console.error('轮询订单状态失败:', error)
    }
  }, 3000)
  
  // 设置最大轮询时间（5分钟）
  setTimeout(() => {
    if (orderStatusPollingTimer.value) {
      console.log('轮询超时，停止轮询')
      clearInterval(orderStatusPollingTimer.value)
      orderStatusPollingTimer.value = null
    }
  }, 5 * 60 * 1000)
}

// 清除轮询定时器
const clearOrderStatusPolling = () => {
  if (orderStatusPollingTimer.value) {
    clearInterval(orderStatusPollingTimer.value)
    orderStatusPollingTimer.value = null
  }
}

// 立即支付（保留原方法，可能有其他地方调用）
const handlePayment = () => {
  // 直接显示支付确认弹窗
  showPaymentDialog.value = true
}

// 处理返回按钮点击事件
const handleBack = () => {
  ElMessageBox.confirm('是否离开？30分钟未支付订单将自动取消', '确认离开', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 清除倒计时定时器
    if (countdownTimer.value) {
      clearInterval(countdownTimer.value)
      countdownTimer.value = null
    }
    // 返回购物车页面
    router.push('/cart')
  }).catch(() => {
    // 用户取消离开，不执行任何操作
  })
}

// 组件卸载时清除定时器
onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
  // 清除订单状态轮询定时器
  clearOrderStatusPolling()
})
</script>

<style scoped lang="scss">
/* ========== 深色航天主题 · 覆盖 ========== */
.order-container {
  min-height: 100vh !important;
  background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed !important;
  padding: 48px 24px !important;
  max-width: none !important;
  color: #fff !important;
}
.order-container > * { max-width: 900px; margin-left: auto; margin-right: auto; }

/* 顶部标题栏 */
.order-container .order-header {
  border-bottom: 1px solid rgba(78, 205, 196, 0.2) !important;
  padding-bottom: 18px;
  margin-bottom: 24px;
  h2 { color: #fff !important; font-weight: 700; letter-spacing: 3px; }
}
.order-container :deep(.header-left .el-button) {
  color: #4ecdc4 !important;
  &:hover { color: #ffd166 !important; }
}
.order-container .countdown-info {
  display: flex; align-items: center; gap: 8px;
  background: rgba(255, 107, 53, 0.12);
  border: 1px solid rgba(255, 107, 53, 0.3);
  padding: 8px 16px; border-radius: 10px;
  color: #ffd166;
  .countdown-text { color: #cbd5e1; font-size: 13px; letter-spacing: 1px; }
  .countdown-time { color: #ff6b35; font-weight: 700; margin-left: 4px; }
}

/* 各类 section 卡片 */
.order-container .order-section,
.order-container .order-number-section,
.order-container .submit-order {
  background: rgba(17, 40, 88, 0.6) !important;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 22px 24px;
  margin-bottom: 20px;
  color: #cbd5e1;
}
.order-container .order-section h3 {
  color: #fff !important;
  margin: 0 0 16px !important;
  font-size: 18px;
  letter-spacing: 2px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.order-container .order-number-section {
  display: flex; gap: 8px; align-items: center;
  .order-number-label { color: #94a3b8; letter-spacing: 2px; }
  .order-number-value { color: #4ecdc4; font-weight: 600; font-family: monospace; letter-spacing: 1px; }
}

/* 地址区 */
.order-container .no-address {
  text-align: center;
  padding: 20px 0;
  :deep(.el-empty__description p) { color: #94a3b8 !important; }
}
.order-container .selected-address,
.order-container .address-dropdown-item {
  background: rgba(11, 21, 48, 0.55) !important;
  border: 1px solid rgba(255, 255, 255, 0.05) !important;
  border-radius: 12px !important;
  padding: 14px 18px !important;
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 10px;
  transition: all .25s;
  .name-phone { color: #fff; font-weight: 600; letter-spacing: 1px; }
  .address-detail { color: #cbd5e1; font-size: 13px; margin-top: 6px; line-height: 1.6; }
}
.order-container .address-dropdown-item {
  cursor: pointer;
  &:hover { border-color: rgba(78, 205, 196, 0.3); background: rgba(17, 40, 88, 0.8) !important; }
  &.selected { border-color: #4ecdc4 !important; background: rgba(78, 205, 196, 0.1) !important; }
}
.order-container :deep(.address-selector .el-button--text),
.order-container :deep(.address-selector .el-button--primary) {
  color: #4ecdc4 !important;
  background: transparent;
}
.order-container :deep(.address-selector .el-button--primary) {
  background: rgba(78, 205, 196, 0.12) !important;
  border: 1px solid rgba(78, 205, 196, 0.4) !important;
  padding: 8px 18px !important;
  border-radius: 10px !important;
  &:hover {
    background: rgba(78, 205, 196, 0.2) !important;
    color: #7ee8df !important;
  }
}
.order-container :deep(.no-address .el-button--primary) {
  background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
  border: none !important;
  color: #0b1530 !important;
  font-weight: 700;
  letter-spacing: 2px;
  padding: 12px 28px !important;
  border-radius: 10px !important;
}

/* 商品信息 */
.order-container .order-items { display: flex; flex-direction: column; gap: 14px; }
.order-container .order-item {
  display: flex; align-items: center; gap: 16px;
  padding: 14px;
  background: rgba(11, 21, 48, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  transition: border-color .2s;
  &:hover { border-color: rgba(78, 205, 196, 0.25); }
}
.order-container :deep(.order-item .el-image) {
  border-radius: 8px;
  background: #0a0e27;
  flex: 0 0 auto;
}
.order-container .item-info { flex: 1; min-width: 0; }
.order-container .item-title { color: #fff; font-size: 14px; line-height: 1.5; margin-bottom: 4px; }
.order-container .item-price { color: #ff6b35; font-weight: 700; font-size: 16px; }
.order-container .item-quantity { color: #94a3b8; font-size: 13px; margin-top: 2px; }

/* 金额区 */
.order-container .order-amount {
  display: flex; flex-direction: column; gap: 10px;
  padding: 18px 22px !important;
  background: rgba(11, 21, 48, 0.55) !important;
  border: 1px solid rgba(255, 255, 255, 0.05) !important;
  border-radius: 12px !important;
}
.order-container .amount-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 0;
  color: #cbd5e1;
  font-size: 14px; letter-spacing: 1px;
  &.total {
    margin-top: 8px; padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 16px;
    span:first-child { color: #fff; font-weight: 600; }
    .price {
      color: #ff6b35; font-size: 28px; font-weight: 800;
      text-shadow: 0 0 14px rgba(255, 107, 53, 0.3);
    }
  }
  .free { color: #4ecdc4 !important; font-weight: 600; }
}

/* 确认订单按钮 */
.order-container .submit-order {
  text-align: center;
  border: 1px solid rgba(255, 209, 102, 0.25);
  box-shadow: 0 12px 30px rgba(255, 107, 53, 0.12);
}
.order-container :deep(.submit-order .el-button--primary) {
  background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%) !important;
  border: none !important;
  color: #fff !important;
  padding: 14px 56px !important;
  font-size: 16px; font-weight: 700; letter-spacing: 6px;
  border-radius: 12px !important;
  box-shadow: 0 10px 28px rgba(255, 107, 53, 0.35);
  &:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(255, 107, 53, 0.45); }
  &.is-disabled {
    background: rgba(100, 116, 139, 0.3) !important;
    box-shadow: none; color: #94a3b8 !important;
  }
}

/* 弹窗（添加新地址、支付确认）*/
.order-container :deep(.el-overlay) { background: rgba(5, 10, 25, 0.75); }
.order-container :deep(.el-overlay):has(.el-dialog) { backdrop-filter: blur(6px); }
/* ========== 深色主题结束 ========== */

.order-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

/* 订单标题、返回按钮和倒计时 */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-left h2 {
  margin: 0;
}

.header-left .el-button {
  margin: 0;
}

/* 支付弹窗样式 */
.payment-dialog-content {
  padding: 20px 0;
}

.payment-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.amount-label {
  font-size: 16px;
  color: #606266;
}

.amount-value {
  font-size: 24px;
  font-weight: bold;
  color: #F56C6C;
}

.payment-info {
  color: #606266;
  line-height: 1.5;
}

.payment-info p {
  margin: 0;
}

/* 倒计时样式 */
.countdown-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  color: #666;
}

.countdown-info i {
  color: #ff9800;
  font-size: 1.2rem;
}

.countdown-time {
  font-weight: bold;
  color: #ff5722;
  font-family: monospace;
  font-size: 1.1rem;
}

/* 订单号 */
.order-number-section {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.order-number-label {
  font-weight: 500;
  color: #666;
  margin-right: 10px;
}

.order-number-value {
  font-weight: bold;
  color: #333;
}

/* 订单区域 */
.order-section {
  margin-bottom: 30px;
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.order-section h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.1rem;
  color: #333;
  font-weight: 600;
}

/* 地址选择 */
.selected-address {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 6px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.selected-address:hover {
  background-color: #e9ecef;
}

.address-info {
  flex: 1;
}

.name-phone {
  font-weight: 500;
  margin-bottom: 5px;
  color: #333;
}

.address-detail {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* 地址下拉列表 */
.address-dropdown {
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.address-dropdown-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s ease;
}

.address-dropdown-item:last-child {
  border-bottom: none;
}

.address-dropdown-item:hover {
  background-color: #f0f9ff;
}

.address-dropdown-item.selected {
  background-color: #ecf5ff;
  border-left: 4px solid #409EFF;
}

/* 无地址状态 */
.no-address {
  text-align: center;
  padding: 30px 0;
}

/* 提交订单按钮 */
.submit-order {
  text-align: center;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.submit-order .el-button {
  min-width: 200px;
  height: 45px;
  font-size: 1rem;
}

/* 订单金额 */
.order-amount {
  background-color: #f8f9fa;
  border-radius: 6px;
  padding: 15px;
}

.amount-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 0.95rem;
}

.amount-item.total {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #e9ecef;
  font-weight: bold;
  font-size: 1.1rem;
}

.amount-item .price {
  color: #ff5722;
  font-weight: bold;
}

.free {
  color: #28a745;
}
</style>

<!-- 添加地址/支付确认弹窗（el-dialog 渲染到外部，需非 scoped）-->
<style lang="scss">
body .el-dialog:has([class*="添加新地址"]),
body .el-dialog:has(.payment-dialog-content),
body .el-overlay .el-dialog {
    background: linear-gradient(160deg, #112858 0%, #0b1530 100%);
    border: 1px solid rgba(78, 205, 196, 0.25);
    border-radius: 16px;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
    .el-dialog__header {
        padding: 22px 28px 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .el-dialog__title {
        color: #fff !important;
        font-weight: 700;
        letter-spacing: 2px;
    }
    .el-dialog__close { color: #cbd5e1 !important; &:hover { color: #4ecdc4 !important; } }
    .el-dialog__body {
        padding: 24px 28px !important;
        color: #cbd5e1;
        .el-form-item__label { color: #cbd5e1 !important; font-weight: 500; letter-spacing: 1px; }
        .el-input__wrapper,
        .el-textarea__inner {
            background: rgba(11, 21, 48, 0.7) !important;
            box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1) inset !important;
            border-radius: 10px;
            &:hover, &.is-focus {
                box-shadow: 0 0 0 1px rgba(78, 205, 196, 0.5) inset !important;
            }
        }
        .el-input__inner { color: #fff !important; &::placeholder { color: #64748b; } }
        .el-cascader {
            .el-input__wrapper {
                background: rgba(11, 21, 48, 0.7) !important;
                box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1) inset !important;
            }
        }
    }
    .el-dialog__footer {
        padding: 16px 28px 22px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        .el-button {
            letter-spacing: 2px;
            &:not(.el-button--primary) {
                background: rgba(11, 21, 48, 0.5);
                border: 1px solid rgba(255, 255, 255, 0.15);
                color: #cbd5e1;
                &:hover { color: #4ecdc4; border-color: rgba(78, 205, 196, 0.4); }
            }
            &.el-button--primary {
                background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
                border: none !important;
                color: #0b1530 !important;
                font-weight: 700;
                box-shadow: 0 6px 18px rgba(78, 205, 196, 0.3);
                &:hover { transform: translateY(-1px); }
            }
        }
    }
}
body .el-cascader__dropdown,
body .el-picker-panel,
body .el-select-dropdown {
    background: #112858 !important;
    border: 1px solid rgba(78, 205, 196, 0.2) !important;
    .el-cascader-panel, .el-cascader-menu, .el-scrollbar__view {
        background: transparent !important;
    }
    .el-cascader-node__label, .el-select-dropdown__item { color: #cbd5e1 !important; }
    .el-cascader-node:hover, .el-select-dropdown__item:hover {
        background: rgba(78, 205, 196, 0.12) !important;
    }
    .el-cascader-node.in-active-path,
    .el-cascader-node.is-active,
    .el-select-dropdown__item.is-selected { color: #4ecdc4 !important; }
}
.payment-dialog-content {
    .amount-label { color: #cbd5e1; letter-spacing: 2px; }
    .amount-value { color: #ff6b35 !important; font-weight: 800; font-size: 32px; text-shadow: 0 0 12px rgba(255,107,53,0.3); }
    .payment-info p { color: #94a3b8; margin-top: 16px; }
}
</style>