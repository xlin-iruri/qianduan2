<!-- 评论管理 -->
<template>
  <div>
    <el-card>
      <el-page-header
        content="评论管理"
        icon=""
        title="用户评价"
      />

      <!-- 搜索区域 -->
      <div class="search-bar">
        <el-input
          v-model="keyword"
          placeholder="请输入商品名或用户名关键字"
          clearable
          style="width: 300px;"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch" style="margin-left: 10px;">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <!-- 评论表格 -->
      <el-table :data="tableData" style="width: 100%; margin-top: 20px;">
        <el-table-column label="商品" min-width="160">
          <template #default="scope">
            <span>{{ scope.row.productName || '未知商品' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="用户" width="140">
          <template #default="scope">
            <span>{{ scope.row.isAnonymous ? '匿名用户' : (scope.row.username || '未知') }}</span>
          </template>
        </el-table-column>
        <el-table-column label="评分" width="120">
          <template #default="scope">
            <el-rate :model-value="scope.row.rating" disabled />
          </template>
        </el-table-column>
        <el-table-column label="内容" min-width="220">
          <template #default="scope">
            <span>{{ scope.row.content }}</span>
          </template>
        </el-table-column>
        <el-table-column label="图片" width="160">
          <template #default="scope">
            <div v-if="scope.row.images && scope.row.images.length" class="review-images">
              <img
                v-for="(img, idx) in scope.row.images"
                :key="idx"
                :src="resolveImg(img)"
                class="review-img"
              />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="时间" width="180">
          <template #default="scope">
            <span>{{ formatDate(scope.row.createdAt) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-popconfirm
              title="确定要删除该评论吗?"
              confirmButtonText="确定"
              cancelButtonText="取消"
              @confirm="handleDelete(scope.row)"
            >
              <template #reference>
                <el-button type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :page-size="pageSize"
          :current-page="page"
          :page-sizes="[10, 20, 50]"
          background
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/axios.config'

const tableData = ref([])
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const getList = async () => {
  try {
    const res = await axios.get('/adminapi/review/list', {
      params: {
        keyword: keyword.value,
        page: page.value,
        pageSize: pageSize.value
      }
    })
    if (res && typeof res === 'object') {
      tableData.value = res.data || []
      total.value = res.total || 0
    }
  } catch (e) {
    console.error('获取评论列表失败:', e)
    tableData.value = []
    total.value = 0
  }
}

const handleSearch = () => {
  page.value = 1
  getList()
}

const handleReset = () => {
  keyword.value = ''
  page.value = 1
  getList()
}

const handleCurrentChange = (p) => {
  page.value = p
  getList()
}

const handleSizeChange = (s) => {
  pageSize.value = s
  page.value = 1
  getList()
}

const handleDelete = async (row) => {
  try {
    const res = await axios.delete(`/adminapi/review/${row._id}`)
    if (res && (res.ActionType === 'OK' || res.ActionType === undefined)) {
      ElMessage.success('删除成功')
      getList()
    } else {
      ElMessage.error(res?.message || '删除失败')
    }
  } catch (e) {
    console.error('删除评论失败:', e)
  }
}

const formatDate = (d) => {
  if (!d) return ''
  const dt = new Date(d)
  const y = dt.getFullYear()
  const m = String(dt.getMonth() + 1).padStart(2, '0')
  const day = String(dt.getDate()).padStart(2, '0')
  const h = String(dt.getHours()).padStart(2, '0')
  const mm = String(dt.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${mm}`
}

const resolveImg = (src) => {
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  if (src.startsWith('/')) return `http://localhost:3005${src}`
  return src
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.search-bar {
  margin-top: 20px;
  display: flex;
  align-items: center;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.review-images {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.review-img {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #ebeef5;
}
</style>
