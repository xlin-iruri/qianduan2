<!-- 个人信息页面 -->
<template>
  <div class="profile-container">
    <el-page-header content="个人中心" icon="" title="航模交易平台" />
    <el-tabs v-model="activeTab" class="profile-tabs">
      <el-tab-pane label="个人信息" name="profile">
        <el-row :gutter="20" class="profile-row">
          <el-col :span="24">
            <el-card class="profile-form-card">
              <template #header>
                <div class="card-header">
                  <span>个人信息</span>
                </div>
              </template>

              <el-form
                ref="userFormRef"
                :model="userForm"
                :rules="userFormRules"
                label-width="120px"
                class="demo-ruleForm"
              >
                <el-form-item label="用户名" prop="username">
                  <el-input v-model="userForm.username" />
                </el-form-item>
                <el-form-item label="性别" prop="gender">
                  <el-select
                    v-model="userForm.gender"
                    class="m-2"
                    placeholder="Select"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in options"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="个人简介" prop="introduction">
                  <el-input v-model="userForm.introduction" type="textarea" />
                </el-form-item>

                <el-form-item label="头像" prop="avatar">
                  <Upload :avatar="userForm.avatar" @lamchange="handleChange" />
                </el-form-item>

                <el-form-item>
                  <el-button type="primary" @click="updateProfile" :loading="loading">更新</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>

        <!-- 收货地址 -->
        <el-row :gutter="20" class="profile-row">
          <el-col :span="24">
            <el-card class="profile-card">
              <template #header>
                <div class="card-header">
                  <span>收货地址管理</span>
                  <el-button 
                    type="primary" 
                    size="small" 
                    @click="openAddAddressDialog"
                    style="float: right;"
                  >
                    <i class="el-icon-plus"></i> 新增收货地址
                  </el-button>
                </div>
              </template>
              
              <!-- 地址列表 -->
              <div v-if="userInfo.addresses && userInfo.addresses.length > 0" class="address-list">
                <div v-for="(address, index) in userInfo.addresses" :key="address._id" class="address-item">
                  <div class="address-header">
                    <div class="address-name">{{ address.name }}</div>
                    <div class="address-phone">{{ address.phone }}</div>
                    <el-tag v-if="address.isDefault" type="primary" size="small">默认</el-tag>
                  </div>
                  <div class="address-detail">
                    {{ address.province }} {{ address.city }} {{ address.district }} {{ address.street }}
                  </div>
                  <div class="address-actions">
                    <el-button 
                      v-if="!address.isDefault" 
                      type="text" 
                      @click="setDefaultAddress(address._id)"
                    >
                      设置默认
                    </el-button>
                    <el-button type="text" @click="openEditAddressDialog(address)">编辑</el-button>
                    <el-button type="text" @click="deleteAddress(address._id)" style="color: #ff4d4f;">
                      删除
                    </el-button>
                  </div>
                </div>
              </div>

              <!-- 无地址提示 -->
              <div v-else class="no-address">
                <el-empty description="暂无收货地址" />
                <el-button type="primary" @click="openAddAddressDialog" style="margin-top: 20px;">
                  添加第一个地址
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- 最近浏览 -->
      <el-tab-pane label="最近浏览" name="browseHistory">
        <div class="history-section">
          <div class="section-header">
            <h3>最近浏览的商品</h3>
            <el-button 
              type="text" 
              @click="clearBrowseHistory" 
              style="color: #ff4d4f;"
              :disabled="!userInfo.browseHistory || userInfo.browseHistory.length === 0"
            >
              清空记录
            </el-button>
          </div>

          <el-card class="profile-card">
            <div v-if="userInfo.browseHistory && userInfo.browseHistory.length > 0" class="history-list">
              <div v-for="(item, index) in userInfo.browseHistory" :key="item.productId" class="history-item">
                <div class="history-image">
                  <img :src="item.productImage ? `http://localhost:3005${item.productImage}` : '/default-product.jpg'" alt="商品图片" />
                </div>
                <div class="history-info">
                  <div class="history-name">{{ item.productName }}</div>
                  <div class="history-price">¥{{ item.productPrice.toFixed(2) }}</div>
                  <div class="history-time">
                    {{ formatDate(item.viewedAt) }}
                  </div>
                </div>
                <div class="history-actions">
                  <el-button type="primary" size="small" @click="goToProduct(item.productId)">
                    查看商品
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 无浏览记录提示 -->
            <div v-else class="no-data">
              <el-empty description="暂无浏览记录" />
            </div>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- 我的收藏 -->
      <el-tab-pane label="我的收藏" name="favorites">
        <div class="favorites-section">
          <div class="section-header">
            <h3>我的收藏</h3>
          </div>

          <el-card class="profile-card">
            <div v-if="userInfo.favorites && userInfo.favorites.length > 0" class="favorites-list">
              <div v-for="(item, index) in userInfo.favorites" :key="item.productId" class="favorite-item">
                <div class="favorite-image">
                  <img :src="item.productImage ? `http://localhost:3005${item.productImage}` : '/default-product.jpg'" alt="商品图片" />
                </div>
                <div class="favorite-info">
                  <div class="favorite-name">{{ item.productName }}</div>
                  <div class="favorite-price">¥{{ item.productPrice.toFixed(2) }}</div>
                  <div class="favorite-time">
                    收藏于 {{ formatDate(item.favoritedAt) }}
                  </div>
                </div>
                <div class="favorite-actions">
                  <el-button type="primary" size="small" @click="goToProduct(item.productId)">
                    查看商品
                  </el-button>
                  <el-button 
                    type="danger" 
                    size="small" 
                    @click="removeFavorite(item.productId)"
                  >
                    取消收藏
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 无收藏提示 -->
            <div v-else class="no-data">
              <el-empty description="暂无收藏商品" />
            </div>
          </el-card>
        </div>
      </el-tab-pane>

      <!-- 我的订单 -->
      <el-tab-pane label="我的订单" name="orderHistory">
        <div class="order-section">
          <div class="section-header">
          <div class="section-title-with-checkbox">
            <el-checkbox 
              v-model="selectAllOrders" 
              @change="handleSelectAllOrders"
              :disabled="!userInfo.orderHistory || userInfo.orderHistory.length === 0"
            ></el-checkbox>
            <h3>我的订单</h3>
          </div>
          <div class="section-actions">
            <el-button 
              type="danger" 
              size="small" 
              @click="batchDeleteOrders" 
              :disabled="selectedOrderIds.length === 0"
            >
              批量删除({{ selectedOrderIds.length }})
            </el-button>
          </div>
        </div>

          <el-card class="profile-card">
            <div v-if="userInfo.orderHistory && userInfo.orderHistory.length > 0" class="order-list">
              <div v-for="(order, index) in userInfo.orderHistory" :key="order.orderId" class="order-item">
                <div class="order-header">
                  <div class="order-checkbox">
                    <el-checkbox 
                      v-model="selectedOrderIds" 
                      :label="order.orderId"
                      @change="handleOrderSelection"
                    ></el-checkbox>
                  </div>
                  <div class="order-id">订单号: {{ order.orderId }}</div>
                  <div class="order-status">
                    <el-tag :type="getStatusType(order.orderStatus)">
                      {{ getStatusText(order.orderStatus) }}
                    </el-tag>
                  </div>
                  <div class="order-time">{{ formatDate(order.createdAt) }}</div>
                </div>,
                <div class="order-products">
                  <div v-for="(product, pIndex) in order.products" :key="product.productId" class="order-product-item">
                    <div class="order-product-image">
                      <img :src="product.productImage ? `http://localhost:3005${product.productImage}` : '/default-product.jpg'" alt="商品图片" />
                    </div>
                    <div class="order-product-info">
                      <div class="order-product-name">{{ product.productName }}</div>
                      <div class="order-product-price">¥{{ product.price.toFixed(2) }}</div>
                      <div class="order-product-quantity">x{{ product.quantity }}</div>
                    </div>
                  </div>
                </div>
                <div class="order-footer">
                  <div class="order-total">
                    共 {{ order.products.length }} 件商品, 合计: ¥{{ order.totalAmount.toFixed(2) }}
                  </div>
                  <div class="order-actions">
                    <el-button 
                      v-if="order.orderStatus === 0" 
                      type="primary" 
                      size="small" 
                      @click="payOrder(order.orderId, order.orderNumber, order.totalAmount)"
                    >
                      立即支付
                    </el-button>
                    <el-button 
                      v-if="order.orderStatus === 2" 
                      type="primary" 
                      size="small" 
                      @click="confirmReceipt(order.orderId)"
                    >
                      确认收货
                    </el-button>
                    <el-button 
                      v-if="order.orderStatus === 0" 
                      type="danger" 
                      size="small" 
                      @click="cancelOrder(order.orderId)"
                    >
                      取消订单
                    </el-button>
                    <el-button type="text" size="small" @click="viewOrderDetail(order.orderId)">
                      订单详情
                    </el-button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 无订单提示 -->
            <div v-else class="no-data">
              <el-empty description="暂无订单记录" />
              <el-button type="primary" @click="goToMarket" style="margin-top: 20px;">
                去购物
              </el-button>
            </div>
          </el-card>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加/编辑地址对话框 -->
    <el-dialog
      :title="isEditingAddress ? '编辑地址' : '新增地址'"
      v-model="addressDialogVisible"
      width="500px"
    >
      <el-form :model="formAddress" :rules="addressRules" ref="addressFormRef">
        <el-form-item label="收货人" prop="name">
          <el-input v-model="formAddress.name"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formAddress.phone"></el-input>
        </el-form-item>
        <el-form-item label="省份" prop="province">
          <el-input v-model="formAddress.province"></el-input>
        </el-form-item>
        <el-form-item label="城市" prop="city">
          <el-input v-model="formAddress.city"></el-input>
        </el-form-item>
        <el-form-item label="区/县" prop="district">
          <el-input v-model="formAddress.district"></el-input>
        </el-form-item>
        <el-form-item label="详细地址" prop="street">
          <el-input v-model="formAddress.street" type="textarea" :rows="2"></el-input>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="formAddress.isDefault">设为默认地址</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addressDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAddress" :loading="addressLoading">确定</el-button>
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
          <span class="amount-value">¥{{ currentOrderAmount.toFixed(2) }}</span>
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
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '../store'
import service from '../util/axios.config'
import upload from '../util/upload.js'
import Upload from '../components/upload/Upload'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 页面加载时先检查路由查询参数，设置初始标签页
let initialTab = 'profile'
if (route.query.tab && ['profile', 'browseHistory', 'favorites', 'orderHistory'].includes(route.query.tab)) {
  initialTab = route.query.tab
}

// 活跃的标签页
const activeTab = ref(initialTab)

// 用户信息
const userInfo = reactive({
  username: '',
  gender: 0,
  introduction: '',
  avatar: '',
  role: 0,
  addresses: [],
  browseHistory: [],
  favorites: [],
  orderHistory: []
})

// 从Pinia获取当前登录用户信息
const currentUser = computed(() => {
  return userStore.userInfo
})

// 头像URL（用于显示）
const avatarUrl = computed(() =>
  userStore.userInfo.avatar
    ? `http://localhost:3005${userStore.userInfo.avatar}`
    : ''
)

// 解构用户信息
const { username, gender, introduction, avatar } = userStore.userInfo
const userFormRef = ref()
const userForm = reactive({
  username,
  gender,
  introduction,
  avatar,// 头像数据本地展示
  file: null,// 头像数据(提交后端真数据)
})

// 表单数据规则 - 简化规则，去除必填项
const userFormRules = reactive({
  username: [{ required: false, message: "请输入名字", trigger: "blur" }],
  gender: [{ required: false, message: "请选择性别", trigger: "blur" }],
  introduction: [{ required: false, message: "请输入介绍", trigger: "blur" }],
  avatar: [{ required: false, message: "请上传头像", trigger: "blur" }],
})
//性别选择
const options = [
  {
    label: "保密",
    value: 0,
  },
  {
    label: "男",
    value: 1,
  },
  {
    label: "女",
    value: 2,
  },
]

// 用户角色
const userRole = computed(() => {
  const role = userInfo.role || currentUser.value?.role || 0
  return role === 1 ? '管理员' : '用户'
})


const addressFormRef = ref()

// 加载状态
const loading = ref(false)
const addressLoading = ref(false)

// 地址对话框
const addressDialogVisible = ref(false)
const isEditingAddress = ref(false)
const currentEditAddressId = ref('')

// 地址表单
const formAddress = reactive({
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  street: '',
  isDefault: false
})



const addressRules = {
  name: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' }
  ],
  province: [
    { required: true, message: '请输入省份', trigger: 'blur' }
  ],
  city: [
    { required: true, message: '请输入城市', trigger: 'blur' }
  ],
  district: [
    { required: true, message: '请输入区/县', trigger: 'blur' }
  ],
  street: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ]
}

// 页面加载时获取个人信息
onMounted(() => {
  loadPersonalInfo()
})

// 监听订单列表变化，重置全选状态
watch(
  () => userInfo.orderHistory.length,
  () => {
    // 当订单列表变化时，重置全选状态
    selectAllOrders.value = false
    selectedOrderIds.value = []
  }
)

// 监听路由变化，更新活跃标签页
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab && ['profile', 'browseHistory', 'favorites', 'orderHistory'].includes(newTab)) {
      activeTab.value = newTab
    }
  }
)

// 获取个人信息
const loadPersonalInfo = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    // 优先从Vuex获取用户信息
    if (currentUser.value) {
      // 更新用户信息的基本字段
      userInfo.username = currentUser.value.username
      userInfo.id = currentUser.value._id
      userInfo.role = currentUser.value.role || 0
      userInfo.avatar = currentUser.value.avatar
    }
    
    // 从用户表获取最新的用户信息
    try {
      const response = await service.post('/webapi/user/getUserInfo', {
        // 不需要传递userId，后端从token中获取
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ActionType === 'OK') {
        const data = response.data
        if (data) {
          // 更新用户信息
          Object.assign(userInfo, data)
          // 更新Pinia中的用户信息
          userStore.setUserInfo(data)
        }
      }
    } catch (error) {
      console.error('从用户表获取个人信息失败:', error)
      // 继续执行，因为我们会单独获取收藏列表和浏览记录
    }
    
    // 单独获取收藏列表
await loadFavorites()
// 单独获取浏览记录
await loadBrowseHistory()
// 单独获取订单历史
await loadOrderHistory()
  } catch (error) {
    console.error('获取个人信息失败:', error)
  }
}

// 获取浏览记录
const loadBrowseHistory = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }
    
    const res = await service.get('/webapi/history/list', {
      params: {
        page: 1,
        pageSize: 100 // 获取所有浏览记录
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      // 转换浏览记录数据格式，适配现有UI
      const history = res.data.list.map(item => ({
        productId: item.productId,
        productName: item.productInfo.title,
        productImage: item.productInfo.cover,
        productPrice: item.productInfo.price,
        viewedAt: item.viewedAt
      }))
      userInfo.browseHistory = history
    }
  } catch (error) {
    console.error('获取浏览记录失败:', error)
  }
}

// 获取收藏列表
const loadFavorites = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }
    
    const res = await service.get('/webapi/favorite/list', {
      params: {
        page: 1,
        pageSize: 100 // 获取所有收藏
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      // 转换收藏数据格式，适配现有UI
      const favorites = res.data.list.map(item => ({
        productId: item.productId,
        productName: item.productInfo.title,
        productImage: item.productInfo.cover,
        productPrice: item.productInfo.price,
        favoritedAt: item.createdAt
      }))
      userInfo.favorites = favorites
    }
  } catch (error) {
    console.error('获取收藏列表失败:', error)
  }
}

// 获取订单历史
const loadOrderHistory = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      return
    }
    
    const res = await service.get('/webapi/order/list', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      // 转换订单数据格式，适配现有UI
      const orders = res.data.map(order => ({
        orderId: order._id,
        orderNumber: order.orderNumber,
        orderStatus: order.status,
        createdAt: order.createTime,
        totalAmount: order.totalAmount,
        products: order.products.map(product => ({
          productId: product.productId,
          productName: product.name,
          productImage: product.image,
          price: product.price,
          quantity: product.quantity
        }))
      }))
      userInfo.orderHistory = orders
    }
  } catch (error) {
    console.error('获取订单历史失败:', error)
  }
}

// 每次选择完图片之后的回调
const handleChange = (file) => {
  // 作变量转换,使用原生的url对象,将选中的图片转变成upload可识别的url
  userForm.avatar = URL.createObjectURL(file);
  userForm.file = file;// 将url数据赋值给表单
};

// 更新个人信息
const updateProfile = () => {
  userFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      // 打印调试信息
      console.log('开始更新个人信息')
      console.log('userForm:', userForm)
      
      try {
        // 调用upload工具函数来更新个人信息
        const res = await upload("/webapi/user/upload", userForm);
        
        // 打印响应信息
        console.log('收到响应:', res)
        
        if (res && res.ActionType === "OK") {
          // 更新用户信息对象
          const updatedUserData = {
            ...userInfo,
            username: res.data.username || userInfo.username,
            introduction: res.data.introduction || userInfo.introduction,
            gender: res.data.gender || userInfo.gender
          }
          
          // 只有当res.data.avatar有值时才更新avatar字段，否则保持原来的avatar字段不变
          if (res.data.avatar) {
            updatedUserData.avatar = res.data.avatar
          }
          
          // 更新userInfo对象
          Object.assign(userInfo, updatedUserData)
          
          // 更新本地存储的用户信息
          const currentUser = JSON.parse(localStorage.getItem('userInfo')) || {}
          const updatedUser = {
            ...currentUser,
            ...updatedUserData
          }
          localStorage.setItem('userInfo', JSON.stringify(updatedUser))
          
          // 更新Pinia中的用户信息
          userStore.setUserInfo(updatedUser)
          
          ElMessage.success("更新成功");
        } else {
          ElMessage.error(res?.error || '个人信息更新失败')
        }
      } catch (error) {
        // 打印详细的错误信息
        console.error('更新个人信息失败:', error)
        if (error.response) {
          console.error('响应状态码:', error.response.status)
          console.error('响应数据:', error.response.data)
          ElMessage.error(`更新失败: ${error.response.data?.error || error.response.statusText}`)
        } else if (error.request) {
          console.error('请求已发送，但没有收到响应:', error.request)
          ElMessage.error('更新失败，未收到服务器响应')
        } else {
          console.error('请求配置错误:', error.message)
          ElMessage.error(`更新失败: ${error.message}`)
        }
      } finally {
        loading.value = false
      }
    }
  });
}

// 打开添加地址对话框
const openAddAddressDialog = () => {
  isEditingAddress.value = false
  currentEditAddressId.value = ''
  // 重置表单
  Object.assign(formAddress, {
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    street: '',
    isDefault: false
  })
  addressDialogVisible.value = true
}

// 打开编辑地址对话框
const openEditAddressDialog = (address) => {
  isEditingAddress.value = true
  currentEditAddressId.value = address._id
  // 填充表单
  Object.assign(formAddress, address)
  addressDialogVisible.value = true
}

// 保存地址
const saveAddress = async () => {
  try {
    await addressFormRef.value.validate()
    addressLoading.value = true
    
    const token = localStorage.getItem('token')
    const userId = JSON.parse(localStorage.getItem('userInfo'))?.id || ''
    
    let response
    if (isEditingAddress.value) {
      // 更新地址
      response = await service.post('/webapi/user/updateAddress', {
        addressId: currentEditAddressId.value,
        address: formAddress
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
    } else {
      // 添加地址
      response = await service.post('/webapi/user/addAddress', {
        address: formAddress
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
    }
    
    if (response.ActionType === 'OK') {
      ElMessage.success(isEditingAddress.value ? '地址更新成功' : '地址添加成功')
      addressDialogVisible.value = false
      // 重新加载个人信息
      loadPersonalInfo()
    }
  } catch (error) {
    console.error('保存地址失败:', error)
    ElMessage.error('保存地址失败')
  } finally {
    addressLoading.value = false
  }
}

// 设置默认地址
const setDefaultAddress = async (addressId) => {
  try {
    const token = localStorage.getItem('token')
    
    const response = await service.post('/webapi/user/setDefaultAddress', {
      addressId
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('默认地址设置成功')
      // 重新加载个人信息
      loadPersonalInfo()
    }
  } catch (error) {
    console.error('设置默认地址失败:', error)
    ElMessage.error('设置默认地址失败')
  }
}

// 删除地址
const deleteAddress = async (addressId) => {
  try {
    await ElMessageBox.confirm('确定要删除这个地址吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const token = localStorage.getItem('token')
    
    const response = await service.post('/webapi/user/deleteAddress', {
      addressId
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('地址删除成功')
      // 重新加载个人信息
      loadPersonalInfo()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除地址失败:', error)
      ElMessage.error('删除地址失败')
    }
  }
}

// 清空浏览记录
const clearBrowseHistory = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有浏览记录吗？', '确认清空', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const res = await service.post('/webapi/history/clear', {}, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success('浏览记录清空成功')
      // 更新本地数据
      userInfo.browseHistory = []
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清空浏览记录失败:', error)
      ElMessage.error(error.response?.data?.error || '清空浏览记录失败')
    }
  }
}

// 取消收藏
const removeFavorite = async (productId) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const res = await service.post('/webapi/favorite/remove', {
      productId
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success('取消收藏成功')
      // 更新本地数据
      const index = userInfo.favorites.findIndex(item => item.productId === productId)
      if (index !== -1) {
        userInfo.favorites.splice(index, 1)
      }
    }
  } catch (error) {
    console.error('取消收藏失败:', error)
    ElMessage.error(error.response?.data?.error || '取消收藏失败')
  }
}

// 支付相关状态
const showPaymentDialog = ref(false)
const currentOrderId = ref('')
const currentOrderNumber = ref('')
const currentOrderAmount = ref(0)
const paymentLoading = ref(false)

// 订单批量删除相关状态
const selectedOrderIds = ref([])
const selectAllOrders = ref(false)
const batchDeleteLoading = ref(false)

// 打开支付确认弹窗
const openPaymentDialog = (orderId, orderNumber, amount) => {
  currentOrderId.value = orderId
  currentOrderAmount.value = amount
  currentOrderNumber.value = orderNumber
  showPaymentDialog.value = true
}

// 支付订单
const payOrder = (orderId, orderNumber, amount) => {
  // 显示支付确认弹窗
  openPaymentDialog(orderId, orderNumber, amount)
}

let paymentCheckTimer = null

const startPaymentCheck = (orderNumber) => {
  let checkCount = 0
  const maxChecks = 60
  
  paymentCheckTimer = setInterval(async () => {
    checkCount++
    
    if (checkCount > maxChecks) {
      stopPaymentCheck()
      return
    }
    
    try {
      const token = localStorage.getItem('token')
      const response = await service.get(`/webapi/order/status/${orderNumber}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      if (response.ActionType === 'OK' && response.data.status !== 0) {
        stopPaymentCheck()
        ElMessage.success('支付成功！')
        await loadOrderHistory()
      }
    } catch (error) {
      console.error('检查订单状态失败:', error)
    }
  }, 3000)
}

const stopPaymentCheck = () => {
  if (paymentCheckTimer) {
    clearInterval(paymentCheckTimer)
    paymentCheckTimer = null
  }
}

const confirmPayment = async () => {
  paymentLoading.value = true
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.post('/webapi/order/pay', {
      orderNumber: currentOrderNumber.value,
      requestId: Date.now().toString()
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success('正在跳转支付页面...')
      showPaymentDialog.value = false
      
      if (response.data && response.data.payUrl) {
        window.open(response.data.payUrl, '_blank')
        startPaymentCheck(currentOrderNumber.value)
      }
    } else {
      ElMessage.error(response.error || '支付失败')
    }
  } catch (error) {
    console.error('支付失败:', error)
    ElMessage.error('支付失败，请检查网络')
  } finally {
    paymentLoading.value = false
  }
}

// 确认收货
const confirmReceipt = async (orderId) => {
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
      // 重新加载订单历史
      await loadOrderHistory()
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

// 取消订单
const cancelOrder = async (orderId) => {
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
      // 重新加载订单历史
      await loadOrderHistory()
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

// 查看订单详情
const viewOrderDetail = (orderId) => {
  router.push(`/order/detail/${orderId}`)
}

// 跳转到商品详情页
const goToProduct = (productId) => {
  router.push(`/product/${productId}`)
}

// 跳转到航模市场
const goToMarket = () => {
  router.push('/models')
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取订单状态文本，与后端保持一致
const getStatusText = (status) => {
  const statusMap = {
    0: '待付款',
    1: '待发货',
    2: '待收货',
    3: '已完成',
    4: '已取消'
  }
  return statusMap[status] || '未知状态'
}

// 获取订单状态标签类型，与后端保持一致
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

// 处理订单选择变化
const handleOrderSelection = () => {
  console.log('选中的订单ID:', selectedOrderIds.value)
  
  // 更新全选状态
  if (userInfo.orderHistory && userInfo.orderHistory.length > 0) {
    selectAllOrders.value = selectedOrderIds.value.length === userInfo.orderHistory.length
  } else {
    selectAllOrders.value = false
  }
}

// 处理全选/取消全选
const handleSelectAllOrders = () => {
  if (selectAllOrders.value) {
    // 全选所有订单
    if (userInfo.orderHistory && userInfo.orderHistory.length > 0) {
      selectedOrderIds.value = userInfo.orderHistory.map(order => order.orderId)
    }
  } else {
    // 取消全选
    selectedOrderIds.value = []
  }
}

// 批量删除订单
const batchDeleteOrders = async () => {
  if (selectedOrderIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的订单')
    return
  }
  
  try {
    await ElMessageBox.confirm('确定要删除选中的订单吗？', '批量删除订单', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    batchDeleteLoading.value = true
    
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('请先登录')
      router.push('/login')
      return
    }
    
    const response = await service.post('/webapi/order/batchDelete', {
      orderIds: selectedOrderIds.value
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.ActionType === 'OK') {
      ElMessage.success(`成功删除 ${response.data.deletedCount} 个订单`)
      // 清空选中的订单
      selectedOrderIds.value = []
      // 重新加载订单列表
      await loadOrderHistory()
    } else {
      ElMessage.error('批量删除订单失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除订单失败:', error)
      ElMessage.error('批量删除订单失败，请检查网络')
    }
  } finally {
    batchDeleteLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.profile-container {
  min-height: 100vh;
  max-width: none;
  margin: 0;
  padding: 38px 24px 64px;
  background:
    linear-gradient(180deg, rgba(11, 21, 48, 0.98) 0%, rgba(10, 14, 39, 1) 100%) fixed;
  color: #cbd5e1;
}

.profile-container > * {
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.profile-container :deep(.el-page-header) {
  margin-bottom: 28px;
  padding: 22px 26px;
  background: rgba(17, 40, 88, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  box-shadow: 0 16px 42px rgba(0, 0, 0, 0.28);
}

.profile-container :deep(.el-page-header__title),
.profile-container :deep(.el-page-header__content) {
  color: #fff;
}

.profile-container :deep(.el-page-header__title) {
  color: #94a3b8;
  letter-spacing: 2px;
}

.profile-container :deep(.el-page-header__content) {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 4px;
}

.profile-container :deep(.el-tabs__nav-wrap::after) {
  background: rgba(255, 255, 255, 0.08);
}

.profile-container :deep(.el-tabs__item) {
  color: #cbd5e1;
  letter-spacing: 2px;
  font-weight: 600;
}

.profile-container :deep(.el-tabs__item:hover),
.profile-container :deep(.el-tabs__item.is-active) {
  color: #4ecdc4;
}

.profile-container :deep(.el-tabs__active-bar) {
  background: #4ecdc4;
}

.profile-container :deep(.el-card) {
  color: #cbd5e1;
  background: rgba(17, 40, 88, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.32);
  backdrop-filter: blur(10px);
}

.profile-container :deep(.el-card__header) {
  background: rgba(11, 21, 48, 0.5);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  color: #fff;
}

.profile-container :deep(.el-card__body) {
  color: #cbd5e1;
}

.profile-container :deep(.el-form-item__label) {
  color: #cbd5e1;
  letter-spacing: 1px;
}

.profile-container :deep(.el-input__wrapper),
.profile-container :deep(.el-textarea__inner),
.profile-container :deep(.el-select .el-input__wrapper) {
  background: rgba(11, 21, 48, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: none !important;
  border-radius: 10px;
}

.profile-container :deep(.el-input__wrapper:hover),
.profile-container :deep(.el-input__wrapper.is-focus),
.profile-container :deep(.el-textarea__inner:hover),
.profile-container :deep(.el-textarea__inner:focus) {
  border-color: rgba(78, 205, 196, 0.48);
}

.profile-container :deep(.el-input__inner),
.profile-container :deep(.el-textarea__inner) {
  color: #fff;
}

.profile-container :deep(.el-input__inner::placeholder),
.profile-container :deep(.el-textarea__inner::placeholder) {
  color: #64748b;
}

.profile-container :deep(.el-button--primary) {
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
  border: none;
  color: #0b1530;
  font-weight: 700;
  letter-spacing: 1px;
  box-shadow: 0 6px 18px rgba(78, 205, 196, 0.28);
}

.profile-container :deep(.el-button--primary:hover) {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(78, 205, 196, 0.4);
}

.profile-container :deep(.el-button--danger) {
  background: rgba(255, 107, 53, 0.12);
  border: 1px solid rgba(255, 107, 53, 0.42);
  color: #ffb08a;
}

.profile-container :deep(.el-button--text) {
  color: #4ecdc4;
}

.profile-container :deep(.el-button--text:hover) {
  color: #ffd166;
}

.profile-container :deep(.el-tag--primary) {
  background: rgba(78, 205, 196, 0.16);
  border-color: rgba(78, 205, 196, 0.36);
  color: #4ecdc4;
}

.profile-container :deep(.el-empty__description p) {
  color: #94a3b8;
}

/* 个人信息样式 - 与后台管理系统保持一致 */
.profile-row {
  margin-top: 20px;
}

.box-card {
  text-align: center;
}

.box-card h3 {
  margin: 15px 0 10px 0;
  font-size: 18px;
  font-weight: 500;
  color: #fff;
}

.box-card h5 {
  margin: 0;
  font-size: 14px;
  color: #94a3b8;
  font-weight: normal;
}

.profile-form-card {
  margin-top: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
}

/* 头像上传区域 */
.avatar-upload-section {
  display: flex;
  align-items: center;
}

/* 收货地址样式 */
.profile-card {
  margin-top: 20px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.address-item {
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  background: rgba(11, 21, 48, 0.52);
  transition: border-color .2s ease, transform .2s ease, box-shadow .2s ease;
}

.address-item:hover {
  transform: translateY(-2px);
  border-color: rgba(78, 205, 196, 0.32);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24);
}

.address-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.address-name {
  font-weight: bold;
  color: #fff;
}

.address-phone {
  color: #94a3b8;
}

.address-detail {
  margin-bottom: 15px;
  color: #cbd5e1;
  line-height: 1.5;
}

.address-actions {
  display: flex;
  gap: 10px;
}

.no-address {
  text-align: center;
  padding: 40px 0;
}

/* 通用无数据样式 */
.no-data {
  text-align: center;
  padding: 40px 0;
}

/* 浏览记录样式 */
.history-section, .favorites-section, .order-section {
  margin-top: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  margin: 0;
  font-size: 22px;
  color: #fff;
  letter-spacing: 3px;
}

/* 浏览记录列表 */
.history-list, .favorites-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.history-item, .favorite-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  background: rgba(11, 21, 48, 0.52);
  transition: border-color .2s ease, transform .2s ease, box-shadow .2s ease;
}

.history-item:hover, .favorite-item:hover {
  transform: translateY(-2px);
  border-color: rgba(78, 205, 196, 0.32);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24);
}

.history-image, .favorite-image {
  width: 100px;
  height: 100px;
  overflow: hidden;
  border-radius: 10px;
  background: #0a0e27;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.history-image img, .favorite-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.history-info, .favorite-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-name, .favorite-name {
  font-weight: bold;
  color: #fff;
}

.history-price, .favorite-price {
  color: #ff6b35;
  font-size: 16px;
  font-weight: bold;
  text-shadow: 0 0 12px rgba(255, 107, 53, 0.22);
}

.history-time, .favorite-time {
  color: #94a3b8;
  font-size: 12px;
}

.history-actions, .favorite-actions {
  display: flex;
  gap: 10px;
}

/* 订单样式 */
.section-title-with-checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-actions {
  display: flex;
  gap: 10px;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-item {
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(11, 21, 48, 0.52);
  transition: border-color .2s ease, transform .2s ease, box-shadow .2s ease;
}

.order-item:hover {
  transform: translateY(-2px);
  border-color: rgba(78, 205, 196, 0.32);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.24);
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: rgba(17, 40, 88, 0.56);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.order-checkbox {
  margin-right: 15px;
  display: flex;
  align-items: center;
}

.order-id {
  font-weight: bold;
  color: #fff;
  margin-right: 15px;
  flex: 1;
}

.order-time {
  color: #94a3b8;
  font-size: 12px;
}

.order-status {
  margin-right: 15px;
}

.order-products {
  padding: 15px;
}

.order-product-item {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
}

.order-product-item:last-child {
  margin-bottom: 0;
}

.order-product-image {
  width: 80px;
  height: 80px;
  overflow: hidden;
  border-radius: 10px;
  background: #0a0e27;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.order-product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.order-product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.order-product-name {
  color: #fff;
}

.order-product-price {
  color: #ff6b35;
  font-weight: bold;
}

.order-product-quantity {
  color: #94a3b8;
  font-size: 12px;
}

.order-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: rgba(17, 40, 88, 0.48);
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.order-total {
  font-weight: bold;
  color: #fff;
}

.order-actions {
  display: flex;
  gap: 10px;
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
  color: #94a3b8;
}

.amount-value {
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
}

.payment-info {
  color: #cbd5e1;
  line-height: 1.5;
}

.payment-info p {
  margin: 0;
}
</style>
