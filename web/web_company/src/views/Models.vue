<template>
  <div class="product-list-container">
    <div class="page-head">
      <div class="page-eyebrow">AEROSPACE MODEL MARKET</div>
      <h2 class="page-title"><span class="title-gradient">航模市场</span></h2>
      <p class="page-subtitle">精选火箭 · 卫星 · 飞船 · 空间站 · 探测器</p>
    </div>

    <!-- 搜索栏 -->
    <div class="search-bar">
      <div class="search-input-wrapper">
        <el-input 
          v-model="searchKeyword" 
          placeholder="搜索航模..." 
          clearable
          @input="handleSearchInput"
          @keyup.enter="handleSearch"
          @focus="handleSearchFocus"
          @blur="handleSearchBlur"
        >
          <template #append>
            <el-button type="primary" @click="handleSearch"><el-icon><Search /></el-icon> 搜索</el-button>
          </template>
        </el-input>
        <!-- 搜索历史下拉 -->
        <div class="search-history" ref="searchHistoryRef" v-if="searchHistory.length > 0 && !searchKeyword && showHistoryDropdown" @mousedown="handleHistoryMouseDown">
          <div class="history-title">搜索历史</div>
          <div class="history-items">
            <el-tag 
              v-for="(keyword, index) in searchHistory" 
              :key="keyword"
              closable
              @close="handleCloseKeyword(keyword)"
              @click.stop="selectSearchHistory(keyword)"
            >
              {{ keyword }}
            </el-tag>
          </div>
          <div class="clear-history" @click="handleClearHistory">清空历史</div>
        </div>
      </div>
    </div>
    
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <div class="filter-section">
        <span>分类：</span>
        <el-select v-model="selectedCategory" placeholder="全部分类" @change="handleCategoryChange">
          <el-option label="全部分类" value="all"></el-option>
          <el-option label="运载火箭" value="rocket"></el-option>
          <el-option label="卫星模型" value="satellite"></el-option>
          <el-option label="飞船模型" value="spaceship"></el-option>
          <el-option label="空间站模型" value="space_station"></el-option>
          <el-option label="探测器模型" value="probe"></el-option>
        </el-select>
      </div>
      <div class="filter-section">
        <span>排序：</span>
        <el-button-group>
          <el-button :type="sortBy === 'default' ? 'primary' : 'default'" @click="setSort('default')">默认</el-button>
          <el-button :type="sortBy === 'price_asc' ? 'primary' : 'default'" @click="setSort('price_asc')">价格↑</el-button>
          <el-button :type="sortBy === 'price_desc' ? 'primary' : 'default'" @click="setSort('price_desc')">价格↓</el-button>
          <el-button :type="sortBy === 'sales' ? 'primary' : 'default'" @click="setSort('sales')">销量↑</el-button>
        </el-button-group>
      </div>
    </div>
    
    <!-- 商品列表 -->
    <div class="product-grid">
      <ProductCard 
        v-for="product in paginatedProducts" 
        :key="product._id"
        :product="product"
      />
    </div>
    
    <!-- 分页栏 -->
    <div class="pagination">
      <el-pagination
        :current-page="currentPage"
        :page-size="pageSize"
        :page-sizes="[8, 16, 24, 32]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch, getCurrentInstance } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import ProductCard from '../components/ProductCard.vue'

// 获取路由实例
const route = useRoute()
const router = useRouter()

// 搜索相关
const searchKeyword = ref('')
const searchHistory = ref([])
const isSearchFocused = ref(false)
const showHistoryDropdown = ref(false)
const debounceTimer = ref(null)
const searchHistoryRef = ref(null)

// 筛选相关
const selectedCategory = ref('all')
const sortBy = ref('default')

// 分页相关
const currentPage = ref(1)
const pageSize = ref(8)

// 获取全局axios实例
const { proxy } = getCurrentInstance()
const axios = proxy.$axios

// 产品列表数据
const products = ref([])
const total = ref(0)
const loading = ref(false)

// 获取产品列表
const fetchProducts = async () => {
  loading.value = true
  const params = {
    page: currentPage.value,
    pageSize: pageSize.value,
    category: selectedCategory.value === 'all' ? undefined : selectedCategory.value,
    keyword: searchKeyword.value || undefined,
    sortBy: sortBy.value === 'default' ? undefined : sortBy.value
  }
  
  try {
    const res = await axios.get('/webapi/product/list', { params })
    if (res.ActionType === 'OK') {
      products.value = res.data.list
      total.value = res.data.total
    }
  } catch (error) {
    console.error('获取产品列表失败:', error)
    ElMessage.error('获取产品列表失败')
  } finally {
    loading.value = false
  }
}

// 分页后的产品列表直接使用API返回的数据
const paginatedProducts = computed(() => {
  return products.value
})

// 防抖搜索函数
const debouncedSearch = () => {
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
  }
  debounceTimer.value = setTimeout(() => {
    fetchProducts()
  }, 500) // 500ms防抖
}

// 处理搜索输入变化（用于实时搜索）
const handleSearchInput = () => {
  debouncedSearch()
}

// 处理搜索（点击搜索按钮或按回车）
const handleSearch = () => {
  // 清除防抖计时器
  if (debounceTimer.value) {
    clearTimeout(debounceTimer.value)
    debounceTimer.value = null
  }
  
  // 添加到搜索历史（仅当点击搜索按钮或按回车时）
  if (searchKeyword.value && !searchHistory.value.includes(searchKeyword.value)) {
    // 添加到搜索历史
    searchHistory.value.unshift(searchKeyword.value)
    // 限制历史记录数量
    if (searchHistory.value.length > 10) {
      searchHistory.value.pop()
    }
    // 保存到localStorage
    saveSearchHistory()
  }
  
  // 重置到第一页并重新获取数据
  currentPage.value = 1
  fetchProducts()
}

// 选择搜索历史
const selectSearchHistory = (keyword) => {
  searchKeyword.value = keyword
  handleSearch()
}

// 搜索框聚焦事件
const handleSearchFocus = () => {
  isSearchFocused.value = true
  showHistoryDropdown.value = true
}

// 搜索框失焦事件
const handleSearchBlur = () => {
  setTimeout(() => {
    showHistoryDropdown.value = false
    isSearchFocused.value = false
  }, 150)
}

// 阻止搜索历史框的点击事件冒泡，防止失焦
const handleHistoryMouseDown = (e) => {
  e.preventDefault()
}

// 处理关闭关键词事件
const handleCloseKeyword = (keyword) => {
  console.log('关闭关键词:', keyword)
  removeSearchHistory(keyword)
  // 只有当还有搜索历史时，才保持下拉框显示
  if (searchHistory.value.length > 0) {
    showHistoryDropdown.value = true
  }
}

// 处理清空历史事件
const handleClearHistory = () => {
  console.log('清空历史点击')
  clearSearchHistory()
  // 保持下拉框显示（虽然清空后会自动隐藏，因为searchHistory.length === 0）
  showHistoryDropdown.value = true
}

// 移除搜索历史
const removeSearchHistory = (keyword) => {
  console.log('删除搜索历史:', keyword)
  console.log('删除前搜索历史:', searchHistory.value)
  const index = searchHistory.value.indexOf(keyword)
  console.log('找到索引:', index)
  if (index !== -1) {
    searchHistory.value.splice(index, 1)
    console.log('删除后搜索历史:', searchHistory.value)
    saveSearchHistory()
    console.log('保存到localStorage成功')
  }
}

// 清空搜索历史
const clearSearchHistory = () => {
  console.log('清空搜索历史')
  searchHistory.value = []
  console.log('清空后搜索历史:', searchHistory.value)
  saveSearchHistory()
  console.log('保存到localStorage成功')
}

// 保存搜索历史到localStorage
const saveSearchHistory = () => {
  localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value))
  console.log('localStorage中的搜索历史:', localStorage.getItem('searchHistory'))
}

// 从localStorage加载搜索历史
const loadSearchHistory = () => {
  const history = localStorage.getItem('searchHistory')
  if (history) {
    searchHistory.value = JSON.parse(history)
  }
}

// 处理分类变化
const handleCategoryChange = () => {
  currentPage.value = 1
  fetchProducts()
}

// 设置排序方式
const setSort = (sortType) => {
  sortBy.value = sortType
  currentPage.value = 1
  fetchProducts()
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchProducts()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchProducts()
}



// 生命周期钩子
onMounted(() => {
  // 加载搜索历史
  loadSearchHistory()
  
  // 检查路由参数，如果有分类ID，设置选中的分类
  if (route.params.id) {
    selectedCategory.value = route.params.id
  }
  
  // 处理支付宝回调参数
  const payment = route.query.payment
  const orderNumber = route.query.orderNumber
  
  if (payment === 'success' && orderNumber) {
    ElMessage.success({
      message: `订单 ${orderNumber} 支付成功！`,
      duration: 5000,
      showClose: true
    })
    // 清除URL参数
    router.replace({ path: '/models' })
  } else if (payment === 'fail') {
    const errorMsg = route.query.error || '支付失败'
    ElMessage.error({
      message: errorMsg,
      duration: 5000,
      showClose: true
    })
    // 清除URL参数
    router.replace({ path: '/models' })
  }
  
  // 获取产品列表
  fetchProducts()
})

// 监听路由参数变化
watch(
  () => route.params.id,
  (newId) => {
    if (newId) {
      selectedCategory.value = newId
      currentPage.value = 1
      fetchProducts()
    }
  }
)

// 监听搜索关键词变化
watch(searchKeyword, (newVal) => {
  if (!newVal) {
    // 搜索关键词为空时重置到第一页
    currentPage.value = 1
  }
})
</script>

<style lang="scss" scoped>
/* ========== 页面容器 · 深空背景 ========== */
.product-list-container {
  min-height: 100vh;
  padding: 60px 24px 40px;
  background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed;
  color: #fff;
}

/* ========== 页面顶部标题区 ========== */
.page-head {
  max-width: 1200px;
  margin: 0 auto 40px;
  text-align: center;
}
.page-eyebrow {
  color: #4ecdc4;
  font-size: 12px;
  letter-spacing: 8px;
  font-weight: 600;
  margin-bottom: 16px;
}
.page-title {
  margin: 0 0 14px;
  font-size: 48px;
  font-weight: 800;
  letter-spacing: 6px;
}
.title-gradient {
  background: linear-gradient(135deg, #ffffff 0%, #4ecdc4 55%, #ffd166 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: 0 0 40px rgba(78, 205, 196, 0.3);
}
.page-subtitle {
  color: #94a3b8;
  font-size: 14px;
  letter-spacing: 3px;
  margin: 0;
}

/* ========== 搜索栏 ========== */
.search-bar {
  max-width: 720px;
  margin: 0 auto 26px;
}
.search-input-wrapper {
  position: relative;
}
:deep(.search-bar .el-input__wrapper) {
  background: rgba(17, 40, 88, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: none !important;
  padding: 6px 14px;
  border-radius: 12px 0 0 12px;
  &:hover, &.is-focus { border-color: rgba(78, 205, 196, 0.5); }
}
:deep(.search-bar .el-input__inner) {
  color: #fff;
  font-size: 15px;
  &::placeholder { color: #64748b; }
}
:deep(.search-bar .el-input-group__append) {
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
  border: none !important;
  padding: 0 !important;
  border-radius: 0 12px 12px 0;
  box-shadow: none;
  .el-button {
    background: transparent;
    color: #0b1530;
    border: none;
    font-weight: 700;
    padding: 0 22px;
    height: 100%;
    &:hover { background: rgba(255, 255, 255, 0.15); }
  }
}

.search-history {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: rgba(17, 40, 88, 0.95);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(78, 205, 196, 0.2);
  border-radius: 12px;
  padding: 16px 18px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  z-index: 100;
  color: #cbd5e1;
}
.history-title {
  font-weight: 600;
  margin-bottom: 12px;
  color: #4ecdc4;
  letter-spacing: 2px;
  font-size: 13px;
}
.history-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}
:deep(.history-items .el-tag) {
  background: rgba(11, 21, 48, 0.7);
  border: 1px solid rgba(78, 205, 196, 0.3);
  color: #cbd5e1;
  cursor: pointer;
  &:hover { border-color: #4ecdc4; color: #4ecdc4; }
  .el-tag__close { color: #94a3b8; }
}
.clear-history {
  text-align: right;
  color: #4ecdc4;
  cursor: pointer;
  font-size: 13px;
  &:hover { color: #ffd166; }
}

/* ========== 筛选栏 ========== */
.filter-bar {
  max-width: 1200px;
  margin: 0 auto 30px;
  background: rgba(17, 40, 88, 0.6);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 18px 26px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #cbd5e1;
}
.filter-section > span {
  color: #94a3b8;
  letter-spacing: 3px;
  font-size: 13px;
  font-weight: 600;
}

/* Element Plus 选择器深色覆盖 */
:deep(.filter-bar .el-select .el-input__wrapper),
:deep(.filter-bar .el-input__wrapper) {
  background: rgba(11, 21, 48, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: none !important;
  border-radius: 10px;
  &:hover { border-color: rgba(78, 205, 196, 0.4); }
}
:deep(.filter-bar .el-input__inner) { color: #fff; }
:deep(.filter-bar .el-select .el-input__suffix) { color: #cbd5e1; }

/* 排序按钮组 */
:deep(.filter-bar .el-button-group .el-button) {
  background: rgba(11, 21, 48, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  font-size: 13px;
  letter-spacing: 1px;
  &:hover { color: #4ecdc4; border-color: rgba(78, 205, 196, 0.3); }
  &.el-button--primary {
    background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
    border-color: transparent;
    color: #0b1530;
    font-weight: 700;
    box-shadow: 0 4px 12px rgba(78, 205, 196, 0.35);
  }
}

/* ========== 商品网格 ========== */
.product-grid {
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
  align-items: stretch;
}

/* ========== 分页 ========== */
.pagination {
  max-width: 1200px;
  margin: 40px auto 0;
  display: flex;
  justify-content: center;
}
:deep(.el-pagination) {
  background: transparent;
  color: #cbd5e1;

  .el-pagination__total, .el-pagination__jump {
    color: #cbd5e1;
  }
  .el-pagination__editor .el-input__wrapper,
  .el-select .el-input__wrapper {
    background: rgba(11, 21, 48, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: none !important;
  }
  .el-input__inner { color: #fff; }
  .btn-prev, .btn-next {
    background: rgba(17, 40, 88, 0.5) !important;
    color: #cbd5e1 !important;
    border-radius: 8px;
    margin: 0 4px;
  }
  .el-pager li {
    background: rgba(17, 40, 88, 0.5);
    color: #cbd5e1;
    border-radius: 8px;
    margin: 0 2px;
    &:hover { color: #4ecdc4; }
    &.is-active {
      background: linear-gradient(135deg, #4ecdc4, #7ee8df);
      color: #0b1530;
      font-weight: 700;
    }
  }
}

/* ========== 响应式 ========== */
@media (max-width: 768px) {
  .product-list-container { padding: 30px 14px; }
  .page-title { font-size: 32px; letter-spacing: 2px; }
  .filter-bar { flex-direction: column; align-items: flex-start; gap: 14px; padding: 16px; }
  .product-grid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 14px; }
}
</style>