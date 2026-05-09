<template>
  <div>
    <h3>订单列表</h3>
    <el-divider></el-divider>
    
    <!-- 搜索和筛选表单 -->
    <div class="search-container">
      <el-form :inline="true" :model="searchForm" class="search-form" size="small">
        <el-form-item label="订单搜索" class="search-item">
          <el-input
            v-model="searchForm.searchValue"
            placeholder="请输入订单号或订单ID"
            clearable
            @keyup.enter="handleSearch"
            style="width: 250px;"
          >
          </el-input>
        </el-form-item>
        <el-form-item label="用户名" class="search-item">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
            style="width: 200px;"
          >
          </el-input>
        </el-form-item>
        <el-form-item label="订单状态" class="search-item">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择订单状态"
            clearable
            @change="handleSearch"
            style="width: 150px;"
          >
            <el-option label="待支付" :value="0" />
            <el-option label="已支付" :value="1" />
            <el-option label="已发货" :value="2" />
            <el-option label="已完成" :value="3" />
            <el-option label="已取消" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="退款状态" class="search-item">
          <el-select
            v-model="searchForm.refundStatus"
            placeholder="请选择退款状态"
            clearable
            @change="handleSearch"
            style="width: 150px;"
          >
            <el-option label="无退款" :value="0" />
            <el-option label="退款申请中" :value="1" />
            <el-option label="退款成功" :value="2" />
            <el-option label="退款失败" :value="3" />
          </el-select>
        </el-form-item>
        <div class="search-buttons">
          <el-button type="primary" @click="handleSearch" size="small">搜索</el-button>
          <el-button @click="resetSearch" size="small">重置</el-button>
        </div>
      </el-form>
      
      <!-- 批量操作区域 -->
      <div class="batch-operation">
        <el-button 
          type="primary" 
          size="small" 
          :disabled="selectedRows.length === 0"
          @click="batchNextStatus"
        >
          批量更新状态
        </el-button>
        <el-button 
          type="danger" 
          size="small" 
          :disabled="selectedRows.length === 0"
          @click="showBatchDeleteDialog"
          style="margin-left: 10px;"
        >
          批量删除
        </el-button>
        <span class="batch-info">已选择 {{ selectedRows.length }} 个订单</span>
      </div>
    </div>
    
    <!-- 表格 -->
    <el-table
      :data="tableData"
      stripe
      style="width: 100%"
      @selection-change="handleSelectionChange"
      row-key="_id"
      empty-text="暂无订单"
    >
      <!-- 复选框列 -->
      <el-table-column
        type="selection"
        :reserve-selection="true"
      >
      </el-table-column>
      <el-table-column prop="_id" label="订单ID">
        <template #default="scope">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: inline-block;">{{ scope.row._id }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="orderNumber" label="订单号">
        <template #default="scope">
          <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: inline-block;">{{ scope.row.orderNumber }}</span>
        </template>
      </el-table-column>
      <el-table-column label="用户名">
        <template #default="scope">
          <span>{{ getUsername(scope.row) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="totalAmount" label="订单金额" class-name="el-table-column--order-amount">
        <template #default="scope">
          <span style="color: #f56c6c; font-weight: 500;">¥{{ scope.row.totalAmount }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="订单状态">
        <template #default="scope">
          <el-select 
            v-model="scope.row.status" 
            placeholder="请选择" 
            size="small" 
            @change="updateStatus(scope.row)"
            :disabled="scope.row.status === 3 || scope.row.status === 4"
          >
            <el-option label="待支付" :value="0" />
            <el-option label="已支付" :value="1" />
            <el-option label="已发货" :value="2" />
            <el-option label="已完成" :value="3" />
            <el-option label="已取消" :value="4" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="refundStatus" label="退款状态">
        <template #default="scope">
          <el-tag :type="getRefundStatusType(scope.row.refundStatus)" size="small">
            {{ getRefundStatusText(scope.row.refundStatus) }}
          </el-tag>
          <el-button 
            v-if="scope.row.refundStatus === 1" 
            type="success" 
            size="small" 
            @click="handleRefund(scope.row)"
            style="margin-left: 5px;"
          >
            处理
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间">
        <template #default="scope">
          <span>{{ formatDate(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="350">
        <template #default="scope">
          <el-button type="primary" size="small" @click="viewOrder(scope.row)">查看详情</el-button>
          <el-button 
            v-if="scope.row.status === 1" 
            type="warning" 
            size="small" 
            @click="openShipDialog(scope.row)" 
            style="margin-left: 10px;"
          >发货</el-button>
          <el-button 
            v-if="scope.row.status >= 2" 
            type="info" 
            size="small" 
            @click="openLogisticsManageDialog(scope.row)" 
            style="margin-left: 10px;"
          >物流管理</el-button>
          <el-button type="success" size="small" @click="nextStatus(scope.row)" style="margin-left: 10px;" :disabled="scope.row.status === 3 || scope.row.status === 4">更新状态</el-button>
          <el-button type="danger" size="small" @click="deleteOrder(scope.row)" style="margin-left: 10px;">删除订单</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="pagination-container" style="margin-top: 20px;">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="currentPage"
        :page-sizes="[5, 10, 20, 50]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :background="true"
      >
      </el-pagination>
    </div>
    <!-- 订单详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="订单详情"
      width="800px"
    >
      <div v-if="selectedOrder">
        <h4>订单基本信息</h4>
        <el-divider></el-divider>
        <el-form :model="selectedOrder" label-width="100px" size="small" class="order-detail-form">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="订单ID">
                <el-input v-model="selectedOrder._id" readonly></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="订单号">
                <el-input v-model="selectedOrder.orderNumber" readonly></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="用户名">
                <el-input 
                  :value="getUsername(selectedOrder)" 
                  readonly
                ></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="订单金额">
                <el-input :value="'¥' + selectedOrder.totalAmount" readonly></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="订单状态">
                <el-input :value="getStatusText(selectedOrder.status)" readonly></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="创建时间">
                <el-input :value="formatDate(selectedOrder.createTime)" readonly></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <h4>商品信息</h4>
        <el-divider></el-divider>
        <el-table
          :data="selectedOrder.products"
          stripe
          style="width: 100%"
          fit
        >
          <el-table-column label="商品图片" width="100">
            <template #default="scope">
              <img 
                :src="getProductImage(scope.row)" 
                alt="商品图片" 
                class="product-image" 
              />
            </template>
          </el-table-column>
          <el-table-column label="商品名称" min-width="200" prop="name">
            <template #default="scope">
              <span>{{ getProductName(scope.row) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="商品价格" width="120" align="center">
            <template #default="scope">
              <span>¥{{ getProductPrice(scope.row) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="quantity" label="购买数量" width="120" align="center">
            <template #default="scope">
              <span>{{ scope.row.quantity || 0 }}</span>
            </template>
          </el-table-column>
          <el-table-column label="小计" width="120" align="center">
            <template #default="scope">
              <span>¥{{ getProductSubtotal(scope.row) }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
    
    
    
    <!-- 批量删除对话框 -->
    <el-dialog
      v-model="batchDeleteDialogVisible"
      title="批量删除订单"
      width="500px"
      :close-on-click-modal="false"
    >
      <div class="batch-delete-content">
        <div class="warning-icon">
          <el-icon class="el-icon--error"><Warning /></el-icon>
        </div>
        <div class="warning-text">
          <p>您确定要删除选中的 <span class="highlight">{{ selectedRows.length }} 个订单</span> 吗？</p>
          <p class="sub-text">此操作不可恢复，请谨慎操作！</p>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="batchDeleteDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="handleBatchDelete" :loading="batchDeleteLoading">
            确认删除
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="refundDialogVisible"
      title="处理退款申请"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="refundOrder" class="refund-dialog-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ refundOrder.orderNumber }}</el-descriptions-item>
          <el-descriptions-item label="退款金额">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ refundOrder.refundAmount?.toFixed(2) || refundOrder.totalAmount?.toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="退款原因">{{ refundOrder.refundReason || '未填写' }}</el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDate(refundOrder.updateTime || refundOrder.createTime) }}</el-descriptions-item>
        </el-descriptions>
        <div style="margin-top: 20px;">
          <p style="margin-bottom: 10px; font-weight: bold;">请选择处理方式：</p>
          <el-radio-group v-model="refundAction">
            <el-radio label="approve">同意退款（将调用支付宝退款接口）</el-radio>
            <el-radio label="reject">拒绝退款</el-radio>
          </el-radio-group>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="refundDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="processRefund" :loading="refundLoading">
            确认处理
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="shipDialogVisible"
      title="订单发货"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="shipOrder" class="ship-dialog-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ shipOrder.orderNumber }}</el-descriptions-item>
          <el-descriptions-item label="收货人">{{ shipOrder.address?.recipient }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ shipOrder.address?.phone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">
            {{ shipOrder.address?.province }}{{ shipOrder.address?.city }}{{ shipOrder.address?.district }}{{ shipOrder.address?.detail }}
          </el-descriptions-item>
        </el-descriptions>
        <el-form :model="shipForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="物流公司" required>
            <el-select v-model="shipForm.companyCode" placeholder="请选择物流公司" style="width: 100%;">
              <el-option 
                v-for="company in logisticsCompanies" 
                :key="company.code" 
                :label="company.name" 
                :value="company.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="物流单号" required>
            <el-input v-model="shipForm.trackingNumber" placeholder="请输入物流单号（仅支持字母和数字）" />
            <div class="form-tip">物流单号只能包含字母和数字</div>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="shipDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleShip" :loading="shipLoading">
            确认发货
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="editLogisticsDialogVisible"
      title="物流管理"
      width="500px"
      :close-on-click-modal="false"
    >
      <div v-if="editLogisticsOrder" class="ship-dialog-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="订单号">{{ editLogisticsOrder.orderNumber }}</el-descriptions-item>
          <el-descriptions-item label="收货人">{{ editLogisticsOrder.address?.recipient }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ editLogisticsOrder.address?.phone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">
            {{ editLogisticsOrder.address?.province }}{{ editLogisticsOrder.address?.city }}{{ editLogisticsOrder.address?.district }}{{ editLogisticsOrder.address?.detail }}
          </el-descriptions-item>
          <el-descriptions-item label="当前物流公司">{{ editLogisticsOrder.logistics?.company || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前物流单号">{{ editLogisticsOrder.logistics?.trackingNumber || '-' }}</el-descriptions-item>
        </el-descriptions>
        <el-form :model="editLogisticsForm" label-width="100px" style="margin-top: 20px;">
          <el-form-item label="物流公司" required>
            <el-select v-model="editLogisticsForm.companyCode" placeholder="请选择物流公司" style="width: 100%;">
              <el-option 
                v-for="company in logisticsCompanies" 
                :key="company.code" 
                :label="company.name" 
                :value="company.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="物流单号" required>
            <el-input v-model="editLogisticsForm.trackingNumber" placeholder="请输入物流单号（仅支持字母和数字）" />
            <div class="form-tip">物流单号只能包含字母和数字</div>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="editLogisticsDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleUpdateLogistics" :loading="editLogisticsLoading">
            确认保存
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Warning } from '@element-plus/icons-vue'
import axios from '../../util/axios.config' // 使用自定义的axios配置
import { useAdminStore } from '../../store'

const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const selectedOrder = ref(null)
const adminStore = useAdminStore()

// 搜索表单数据
const searchForm = ref({
  searchValue: '',
  username: '',
  status: null,
  refundStatus: null
})

const refundDialogVisible = ref(false)
const refundOrder = ref(null)
const refundAction = ref('approve')
const refundLoading = ref(false)

const shipDialogVisible = ref(false)
const shipOrder = ref(null)
const shipLoading = ref(false)
const shipForm = ref({
  companyCode: '',
  trackingNumber: ''
})
const logisticsCompanies = ref([])

const editLogisticsDialogVisible = ref(false)
const editLogisticsOrder = ref(null)
const editLogisticsLoading = ref(false)
const editLogisticsForm = ref({
  companyCode: '',
  trackingNumber: ''
})

// 批量操作相关
const selectedRows = ref([])
const batchUpdateLoading = ref(false)
// 批量删除相关
const batchDeleteDialogVisible = ref(false)
const batchDeleteLoading = ref(false)

// 获取订单列表
const getOrderList = async () => {
  try {
    // 从store获取用户信息，确保存在
    const userInfo = adminStore.userInfo || { role: '1' };
    
    const params = {
      currentPage: currentPage.value,
      pageSize: pageSize.value,
      role: userInfo.role,
      searchValue: searchForm.value.searchValue,
      status: searchForm.value.status,
      username: searchForm.value.username
    };
    
    // 只有当role为2（编辑角色）时才需要userId
    if (userInfo.role === '2' && userInfo._id) {
      params.userId = userInfo._id;
    }
    
    console.log('OrderList.getOrderList - 请求参数:', params);
    
    // 确保status参数正确处理，避免传递null或undefined导致查询失败
    if (params.status === null || params.status === undefined || params.status === '') {
      delete params.status;
    }
    
    // 确保searchValue参数正确处理
    if (params.searchValue === null || params.searchValue === undefined) {
      params.searchValue = '';
    }
    
    console.log('OrderList.getOrderList - 处理后的请求参数:', params);
    
    // 直接调用API，axios拦截器会自动添加token和处理请求头
    const res = await axios.get('/adminapi/order/list', { params: params });
    console.log('OrderList.getOrderList - 响应数据:', res);
    
    // 处理两种可能的响应格式：
    // 1. 对象格式：{ ActionType: 'OK', data: [], total: 0 }
    // 2. 直接返回数据和total字段
    let orders = [];
    let totalCount = 0;
    
    if (res) {
      if (typeof res === 'object' && !Array.isArray(res)) {
        // 对象格式
        orders = res.data || res.orders || [];
        totalCount = res.total || orders.length;
      } else if (Array.isArray(res)) {
        // 数组格式
        orders = res;
        totalCount = res.length;
      }
    }
    
    // 提取所有唯一的用户ID
    const userIds = [...new Set(orders.map(order => order.userId).filter(id => id && typeof id === 'string'))];
    
    // 批量获取用户信息
    const userMap = userIds.length > 0 ? await batchGetUsers(userIds) : {};
    
    // 将用户名关联到订单数据中
    const ordersWithUsername = orders.map(order => {
      const newOrder = { ...order };
      if (newOrder.userId && typeof newOrder.userId === 'string') {
        // 如果userId是字符串，使用userMap中的用户名
        newOrder.username = userMap[newOrder.userId] || '未知';
      } else if (newOrder.userId && typeof newOrder.userId === 'object') {
        // 如果userId是对象，直接使用其username属性
        newOrder.username = newOrder.userId.username || '未知';
      } else {
        newOrder.username = '未知';
      }
      return newOrder;
    });
    
    // 更新数据
    tableData.value = ordersWithUsername;
    total.value = totalCount;
    
    console.log('OrderList.getOrderList - 处理后数据:', {
      tableDataLength: tableData.value.length,
      total: total.value,
      dataSample: tableData.value.slice(0, 1) // 显示第一条数据作为样本
    });
    
    // 检查第一条数据的userId结构
    if (tableData.value.length > 0) {
      console.log('OrderList.getOrderList - 第一条数据:', tableData.value[0]);
      console.log('OrderList.getOrderList - 第一条数据的用户名:', tableData.value[0].username);
    }
    
  } catch (error) {
    console.error('获取订单列表失败:', error);
    tableData.value = [];
    total.value = 0;
    // 不再显示错误消息，因为axios拦截器已经处理
  }
}

// 搜索订单
const handleSearch = () => {
  console.log('handleSearch 被调用，搜索值:', searchForm.value.searchValue, '状态:', searchForm.value.status)
  currentPage.value = 1 // 搜索时重置到第一页
  getOrderList()
}

// 重置搜索条件
const resetSearch = () => {
  searchForm.value = {
    searchValue: '',
    username: '',
    status: null,
    refundStatus: null
  }
  currentPage.value = 1
  getOrderList()
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  const y = d.getFullYear()
  const m = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  const h = d.getHours().toString().padStart(2, '0')
  const min = d.getMinutes().toString().padStart(2, '0')
  const s = d.getSeconds().toString().padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}:${s}`
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '待支付',
    1: '已支付',
    2: '已发货',
    3: '已完成',
    4: '已取消'
  }
  return statusMap[status] || '未知状态'
}

const getRefundStatusText = (status) => {
  const statusMap = {
    0: '无退款',
    1: '退款申请中',
    2: '退款成功',
    3: '退款失败'
  }
  return statusMap[status] || '无退款'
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

// 批量获取用户信息
const batchGetUsers = async (userIds) => {
  try {
    const res = await axios.get('/adminapi/user/list', {
      params: {
        userIds: userIds.join(',')
      }
    })
    
    if (res.ActionType === 'OK' && res.data) {
      // 创建用户ID到用户名的映射
      const userMap = {}
      res.data.forEach(user => {
        userMap[user._id] = user.username
      })
      return userMap
    }
    return {}
  } catch (error) {
    console.error('批量获取用户信息失败:', error)
    return {}
  }
}

// 获取用户名
const getUsername = (row) => {
  // 尝试从各种可能的数据结构中获取用户名
  if (row.userId) {
    if (typeof row.userId === 'object') {
      return row.userId.username || '未知'
    } else if (typeof row.userId === 'string') {
      // 如果row中有username字段，直接使用
      return row.username || '未知'
    }
  }
  if (row.user) {
    if (typeof row.user === 'object') {
      return row.user.username || '未知'
    }
  }
  // 如果userId或user是字符串，可能是用户ID，但我们只显示用户名
  return row.username || '未知'
}

// 获取商品图片URL
const getProductImage = (row) => {
  // 尝试从各种可能的数据结构中获取商品图片
  if (row.productId && typeof row.productId === 'object') {
    // 如果productId是对象，尝试获取image或cover字段
    if (row.productId.image) {
      return `http://localhost:3005${row.productId.image}`
    } else if (row.productId.cover) {
      return `http://localhost:3005${row.productId.cover}`
    }
  } else if (row.product && typeof row.product === 'object') {
    // 如果有product字段，尝试获取image或cover字段
    if (row.product.image) {
      return `http://localhost:3005${row.product.image}`
    } else if (row.product.cover) {
      return `http://localhost:3005${row.product.cover}`
    }
  }
  // 如果直接有image字段
  else if (row.image) {
    return `http://localhost:3005${row.image}`
  }
  // 默认返回空字符串，或者可以返回一个默认图片
  return ''
}

// 获取商品名称
const getProductName = (row) => {
  // 尝试从各种可能的数据结构中获取商品名称
  if (row.productId && typeof row.productId === 'object') {
    return row.productId.name || row.productId.title || '未知'
  } else if (row.product && typeof row.product === 'object') {
    return row.product.name || row.product.title || '未知'
  } else if (row.name) {
    return row.name
  } else if (row.title) {
    return row.title
  }
  return '未知'
}

// 获取商品价格
const getProductPrice = (row) => {
  // 尝试从各种可能的数据结构中获取商品价格
  if (row.productId && typeof row.productId === 'object') {
    return row.productId.price || 0
  } else if (row.product && typeof row.product === 'object') {
    return row.product.price || 0
  } else if (row.price) {
    return row.price
  }
  return 0
}

// 获取商品小计
const getProductSubtotal = (row) => {
  // 计算商品小计 = 商品价格 * 数量
  const price = getProductPrice(row)
  const quantity = row.quantity || 0
  return (price * quantity).toFixed(2)
}

// 更新订单状态
const updateStatus = async (row) => {
  try {
    const res = await axios.put('/adminapi/order/updateStatus', {
      _id: row._id,
      status: row.status
    })
    console.log('updateStatus - 响应数据:', res)
    
    // 统一处理响应结果
    let isSuccess = false;
    if (res) {
      if (typeof res === 'object' && !Array.isArray(res)) {
        isSuccess = res.ActionType === 'OK' || res.ActionType === 'ok';
      } else {
        isSuccess = true;
      }
    } else {
      isSuccess = true;
    }
    
    if (isSuccess) {
      ElMessage.success('订单状态更新成功')
    } else {
      ElMessage.error('订单状态更新失败')
    }
    
    // 无论成功还是失败，都重新获取订单列表，确保数据一致性
    getOrderList()
  } catch (error) {
    console.error('订单状态更新失败:', error)
    // 不再显示错误消息，因为axios拦截器已经处理
  }
}

// 查看订单详情
const viewOrder = (row) => {
  selectedOrder.value = row
  dialogVisible.value = true
}

// 删除订单
const deleteOrder = async (row) => {
  try {
    // 弹出确认对话框
    const confirmResult = await ElMessageBox.confirm(
      `确定要删除订单 ${row.orderNumber} 吗？`,
      '删除订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (confirmResult === 'confirm') {
      // 调用删除API
      const res = await axios.delete(`/adminapi/order/list/${row._id}`)
      
      // 正确处理响应数据，因为axios拦截器返回的是response.data
      if (res.ActionType === 'OK') {
        ElMessage.success('订单删除成功')
        // 刷新订单列表
        getOrderList()
      } else {
        ElMessage.error('订单删除失败')
      }
    }
  } catch (error) {
    // 如果是用户取消操作，不显示错误信息
    if (error !== 'cancel') {
      console.error('删除订单失败:', error)
      // 不再显示错误消息，因为axios拦截器已经处理
    }
  }
}

// 取消订单
const cancelOrder = async (row) => {
  try {
    // 弹出确认对话框
    const confirmResult = await ElMessageBox.confirm(
      `确定要取消订单 ${row.orderNumber} 吗？`,
      '取消订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    if (confirmResult === 'confirm') {
      // 更新订单状态为已取消（4）
      const updatedRow = { ...row, status: 4 }
      await updateStatus(updatedRow)
      // 移除重复提示，因为updateStatus函数已经会显示状态更新结果
    }
  } catch (error) {
    // 如果是用户取消操作，不显示错误信息
    if (error !== 'cancel') {
      console.error('取消订单失败:', error)
      // 移除重复提示，因为updateStatus函数已经会显示状态更新结果
    }
  }
}

// 更新到下一个状态
const nextStatus = async (row) => {
  try {
    // 弹出确认对话框
    const confirmResult = await ElMessageBox.confirm(
      `确定要将订单 ${row.orderNumber} 状态更新为${getStatusText(row.status + 1)}吗？`,
      '更新订单状态',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    if (confirmResult === 'confirm') {
      // 计算下一个状态
      const nextStatusValue = row.status + 1
      const updatedRow = { ...row, status: nextStatusValue }
      await updateStatus(updatedRow)
      // 移除重复提示，因为updateStatus函数已经会显示状态更新结果
    }
  } catch (error) {
    // 如果是用户取消操作，不显示错误信息
    if (error !== 'cancel') {
      console.error('更新订单状态失败:', error)
      // 移除重复提示，因为updateStatus函数已经会显示状态更新结果
    }
  }
}

// 分页相关
const handleSizeChange = (size) => {
  pageSize.value = size
  getOrderList()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  getOrderList()
}

// 处理表格选中行变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 批量更新订单状态到下一个状态
const batchNextStatus = async () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要更新的订单')
    return
  }
  
  try {
    // 检查所有选中订单的状态是否相同
    const firstStatus = selectedRows.value[0].status;
    const allSameStatus = selectedRows.value.every(row => row.status === firstStatus);
    
    if (!allSameStatus) {
      ElMessage.warning('只能批量更新状态相同的订单')
      return;
    }
    
    // 检查状态是否可以更新（不是终态）
    if (firstStatus === 3 || firstStatus === 4) {
      ElMessage.warning('已完成或已取消的订单无法再更新状态')
      return;
    }
    
    // 计算下一个状态
    const nextStatus = firstStatus + 1;
    
    // 弹出确认对话框
    const confirmResult = await ElMessageBox.confirm(
      `确定要将选中的 ${selectedRows.value.length} 个订单状态从${getStatusText(firstStatus)}更新为${getStatusText(nextStatus)}吗？`,
      '批量更新订单状态',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    if (confirmResult === 'confirm') {
      batchUpdateLoading.value = true
      
      // 提取选中订单的ID列表
      const orderIds = selectedRows.value.map(row => row._id)
      
      // 调用批量更新API
      const res = await axios.post('/adminapi/order/batchUpdateStatus', {
        orderIds,
        status: nextStatus,
        remark: '批量更新到下一个状态',
        oldStatus: firstStatus // 添加原状态，便于后端验证
      })
      
      // 处理响应数据
      let isSuccess = false;
      let modifiedCount = 0;
      
      if (res) {
        if (typeof res === 'object' && !Array.isArray(res)) {
          isSuccess = res.ActionType === 'OK' || res.ActionType === 'ok' || res.ActionType === undefined;
          modifiedCount = res.data?.modifiedCount || orderIds.length;
        } else {
          isSuccess = true;
          modifiedCount = orderIds.length;
        }
      } else {
        isSuccess = true;
        modifiedCount = orderIds.length;
      }
      
      if (isSuccess) {
        ElMessage.success(`成功更新 ${modifiedCount} 个订单状态`)
        
        // 清空选中行
        selectedRows.value = []
        
        // 刷新订单列表
        getOrderList()
      } else {
        ElMessage.error(res?.message || '批量状态更新失败')
      }
    }
  } catch (error) {
    // 如果是用户取消操作，不显示错误信息
    if (error !== 'cancel') {
      console.error('批量状态更新失败:', error)
      // 不再显示错误消息，因为axios拦截器已经处理
    }
  } finally {
    batchUpdateLoading.value = false
  }
}

// 显示批量删除对话框
const showBatchDeleteDialog = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要删除的订单')
    return
  }
  
  batchDeleteDialogVisible.value = true
}

// 执行批量删除操作
const handleBatchDelete = async () => {
  try {
    batchDeleteLoading.value = true
    
    // 提取选中订单的ID列表
    const orderIds = selectedRows.value.map(row => row._id)
    
    // 调用批量删除API
    const res = await axios.post('/adminapi/order/batchDelete', {
      orderIds
    })
    
    // 处理批量删除响应
    let isSuccess = false;
    let deletedCount = 0;
    
    console.log('批量删除响应:', res);
    
    // 检查响应格式（axios拦截器已经返回了response.data）
    if (res) {
      // 处理对象格式响应
      if (typeof res === 'object' && !Array.isArray(res)) {
        // 检查ActionType字段
        if (res.ActionType === 'OK' || res.ActionType === 'ok' || res.ActionType === undefined) {
          isSuccess = true;
          deletedCount = res.data?.deletedCount || orderIds.length;
        }
      } 
      // 处理数组格式响应或其他格式（直接成功）
      else {
        isSuccess = true;
        deletedCount = orderIds.length;
      }
    } else {
      // 如果没有响应数据，假设删除成功
      isSuccess = true;
      deletedCount = orderIds.length;
    }
    
    if (isSuccess) {
      ElMessage.success(`成功删除 ${deletedCount} 个订单`)
      
      // 关闭对话框
      batchDeleteDialogVisible.value = false
      
      // 清空选中行
      selectedRows.value = []
      
      // 刷新订单列表
      getOrderList()
    } else {
      ElMessage.error('批量删除失败')
    }
  } catch (error) {
    console.error('批量删除失败:', error)
    // 不再显示错误消息，因为axios拦截器已经处理
  } finally {
    batchDeleteLoading.value = false
  }
}

// 组件挂载时获取数据
onMounted(() => {
  getOrderList()
})

const handleRefund = (row) => {
  refundOrder.value = row
  refundAction.value = 'approve'
  refundDialogVisible.value = true
}

const processRefund = async () => {
  if (!refundOrder.value) return
  
  refundLoading.value = true
  
  try {
    const res = await axios.post('/adminapi/order/refund/process', {
      orderId: refundOrder.value._id,
      action: refundAction.value
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success(res.message || '退款处理成功')
      refundDialogVisible.value = false
      getOrderList()
    } else {
      ElMessage.error(res.message || '退款处理失败')
    }
  } catch (error) {
    console.error('退款处理失败:', error)
    ElMessage.error('退款处理失败')
  } finally {
    refundLoading.value = false
  }
}

const openShipDialog = async (row) => {
  shipOrder.value = row
  shipForm.value = {
    companyCode: '',
    trackingNumber: ''
  }
  
  if (logisticsCompanies.value.length === 0) {
    await getLogisticsCompanies()
  }
  
  shipDialogVisible.value = true
}

const getLogisticsCompanies = async () => {
  try {
    const res = await axios.get('/adminapi/order/logistics/companies')
    if (res.ActionType === 'OK') {
      logisticsCompanies.value = res.data
    }
  } catch (error) {
    console.error('获取物流公司列表失败:', error)
  }
}

const handleShip = async () => {
  if (!shipForm.value.companyCode) {
    ElMessage.warning('请选择物流公司')
    return
  }
  if (!shipForm.value.trackingNumber) {
    ElMessage.warning('请输入物流单号')
    return
  }
  
  const trackingNumberPattern = /^[A-Za-z0-9]+$/
  if (!trackingNumberPattern.test(shipForm.value.trackingNumber)) {
    ElMessage.warning('物流单号只能包含字母和数字')
    return
  }
  
  shipLoading.value = true
  
  try {
    const res = await axios.post('/adminapi/order/ship', {
      orderId: shipOrder.value._id,
      companyCode: shipForm.value.companyCode,
      trackingNumber: shipForm.value.trackingNumber
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success('发货成功')
      shipDialogVisible.value = false
      getOrderList()
    } else {
      ElMessage.error(res.message || '发货失败')
    }
  } catch (error) {
    console.error('发货失败:', error)
    ElMessage.error('发货失败')
  } finally {
    shipLoading.value = false
  }
}

const openLogisticsManageDialog = (order) => {
  editLogisticsOrder.value = order
  editLogisticsForm.value = {
    companyCode: order.logistics?.companyCode || '',
    trackingNumber: order.logistics?.trackingNumber || ''
  }
  editLogisticsDialogVisible.value = true
}

const handleUpdateLogistics = async () => {
  if (!editLogisticsForm.value.companyCode) {
    ElMessage.warning('请选择物流公司')
    return
  }
  if (!editLogisticsForm.value.trackingNumber) {
    ElMessage.warning('请输入物流单号')
    return
  }
  
  const trackingNumberPattern = /^[A-Za-z0-9]+$/
  if (!trackingNumberPattern.test(editLogisticsForm.value.trackingNumber)) {
    ElMessage.warning('物流单号只能包含字母和数字')
    return
  }
  
  editLogisticsLoading.value = true
  
  try {
    const res = await axios.post('/adminapi/order/logistics/update', {
      orderId: editLogisticsOrder.value._id,
      companyCode: editLogisticsForm.value.companyCode,
      trackingNumber: editLogisticsForm.value.trackingNumber
    })
    
    if (res.ActionType === 'OK') {
      ElMessage.success('物流信息保存成功')
      editLogisticsDialogVisible.value = false
      getOrderList()
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    console.error('保存物流信息失败:', error)
    ElMessage.error('保存失败')
  } finally {
    editLogisticsLoading.value = false
  }
}
</script>

<style scoped>
/* 搜索容器样式 */
.search-container {
  margin-bottom: 20px;
  padding: 0;
  background-color: transparent;
  box-shadow: none;
}

/* 搜索表单样式 */
.search-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 12px;
  width: 100%;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 搜索项样式 */
.search-item {
  display: flex;
  align-items: center;
  margin-bottom: 0;
}

/* 表单项标签样式 */
:deep(.el-form-item__label) {
  margin-right: 10px;
  padding: 0;
  font-weight: 500;
  color: #303133;
}

/* 表单项样式 */
:deep(.el-form-item) {
  margin-bottom: 0;
}

/* 搜索按钮组样式 */
.search-buttons {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  padding: 0;
}

/* 按钮样式优化 */
:deep(.el-button) {
  padding: 9px 18px;
  margin: 0;
  font-weight: 500;
  border-radius: 6px;
  transition: all 0.3s ease;
}

/* 输入框和选择器样式 */
:deep(.el-input),
:deep(.el-select) {
  margin-bottom: 0;
  width: 250px;
}

/* 搜索按钮组中的表单项 */
:deep(.search-buttons .el-form-item) {
  margin: 0;
}

/* 批量操作区域样式 */
.batch-operation {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 10px;
  padding: 12px 20px;
  background-color: #f5f7fa;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 批量操作信息样式 */
.batch-info {
  color: #606266;
  font-size: 14px;
  font-weight: 500;
}

.refund-dialog-content {
  padding: 10px 0;
}

.ship-dialog-content {
  padding: 10px 0;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

/* 分页容器样式 */
.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 10px;
  padding: 0;
  background-color: transparent;
  border-radius: 0;
  box-shadow: none;
}

/* 表格容器样式 */
.el-table-container {
  width: 100%;
  overflow-x: auto;
}

/* 表格样式优化 */
:deep(.el-table) {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 表格头部样式 */
:deep(.el-table__header-wrapper) {
  background-color: #fafafa;
}

:deep(.el-table__header th) {
  background-color: #fafafa;
  color: #303133;
  font-weight: 600;
  font-size: 14px;
  padding: 15px 18px;
  border-bottom: 2px solid #ebeef5;
  text-align: left;
  vertical-align: middle;
  box-sizing: border-box;
}

/* 确保操作列有足够宽度 */
:deep(.el-table__body .el-table__cell:last-child) {
  min-width: 300px;
  text-align: left;
}

/* 表格行样式 */
:deep(.el-table__body tr) {
  transition: all 0.3s ease;
  height: 70px;
}

:deep(.el-table__body tr:hover) {
  background-color: #f5f7fa !important;
}

/* 确保表格内容填满整个宽度 */
:deep(.el-table__body-wrapper) {
  width: 100%;
}

/* 确保表格列均匀分布 */
:deep(.el-table__cell) {
  text-align: left;
  vertical-align: middle;
  box-sizing: border-box;
}

:deep(.el-table__body td) {
  padding: 15px 18px;
  border-bottom: 1px solid #ebeef5;
  font-size: 14px;
  color: #606266;
  text-align: left;
  vertical-align: middle;
  box-sizing: border-box;
}

/* 统一表头和数据行的对齐方式 */
/* 确保所有列的表头和数据行对齐 */
:deep(.el-table__header th),
:deep(.el-table__body td) {
  text-align: left;
}

/* 操作列的操作按钮组样式 */

/* 操作按钮组样式 */
:deep(.el-table__body .el-button) {
  margin: 0 5px;
  padding: 6px 12px;
  font-size: 12px;
  border-radius: 4px;
}

/* 订单ID和订单号列样式 */
:deep(.el-table__body .el-table-column--selection) {
  width: 50px;
}

/* 订单金额样式 */
:deep(.el-table__body .el-table-column--order-amount) {
  color: #f56c6c;
  font-weight: 500;
}

/* 状态选择器样式 */
:deep(.el-table .el-select) {
  width: 100px;
}

/* 优化状态选择器和操作按钮的间距 */
:deep(.el-table__body td .el-select) {
  margin-right: 10px;
}

/* 批量删除对话框样式 */
.batch-delete-content {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 20px 0;
}

.warning-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background-color: rgba(245, 108, 108, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.warning-icon .el-icon {
  font-size: 32px;
  color: #f56c6c;
}

.warning-text {
  flex: 1;
}

.warning-text p {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #303133;
  line-height: 1.5;
}

.warning-text .highlight {
  color: #f56c6c;
  font-weight: 600;
}/* 警告文本的子文本样式 */
.warning-text .sub-text {
  font-size: 14px;
  color: #909399;
  margin-top: 10px;
}

/* 订单详情对话框中商品图片样式 */
.product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}

/* 确保商品图片列居中对齐 */
.el-table__cell {
  vertical-align: middle;
  text-align: center;
}

/* 商品名称列左对齐 */
.el-table__cell:nth-child(2) {
  text-align: left;
}
</style>