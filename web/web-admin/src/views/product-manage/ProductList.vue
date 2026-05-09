<!-- 产品列表 -->
<template>
    <div>
        <el-card>
            <el-page-header
                content="商品列表"
                icon=""
                title="航模商品"
            />

            <!-- 搜索区域 -->
            <div class="search-bar">
                <el-input
                    v-model="keyword"
                    placeholder="请输入商品名称/描述关键字"
                    clearable
                    style="width: 300px;"
                    @keyup.enter="handleSearch"
                />
                <el-button type="primary" @click="handleSearch" style="margin-left: 10px;">搜索</el-button>
                <el-button @click="handleReset">重置</el-button>
            </div>

            <!-- table表单控件 -->
            <el-table
                :data="tableData"
                style="width: 100%"
            >
                <el-table-column
                    prop="title"
                    label="商品名称"
                    width="180"
                />
                  <el-table-column
                    prop="introduction"
                    label="简要描述"
                    width="180"
                />
                <el-table-column
                    prop="stock"
                    label="库存数量"
                    width="120"
                >
                    <template #default="scope">
                        {{ scope.row.stock || 0 }}
                    </template>
                </el-table-column>
                <el-table-column
                    prop="price"
                    label="商品价格"
                    width="120"
                >
                    <template #default="scope">
                        ¥{{ scope.row.price }}
                    </template>
                </el-table-column>
                <el-table-column label="更新时间">
                    <template #default="scope">
                        {{formatTime.getTime(scope.row.editTime)}}
                    </template>
                </el-table-column>


                <el-table-column label="操作">
                    <template #default="scope">

                        <el-button
                            circle
                            :icon="Edit"
                             @click="handleEdit(scope.row)"
                        ></el-button>

                        <el-popconfirm
                            title="你确定要删除吗?"
                            confirmButtonText="确定"
                            cancelButtonText="取消"
                            @confirm="handleDelete(scope.row)"
                        >
                            <template #reference>
                                <el-button
                                    circle
                                    :icon="Delete"
                                    type="danger"
                                ></el-button>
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
import { ref, onMounted } from "vue";
import axios from "../../util/axios.config";
import formatTime from "../../../util/formatTime";
import {  Edit, Delete } from "@element-plus/icons-vue";
import {useRouter} from 'vue-router'
const router = useRouter()
const tableData = ref([]);
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

onMounted(() => {
  getTableData();
});

// 获取产品列表数据
const getTableData = async () => {
  const res = await axios.get(`/adminapi/product/list`, {
    params: {
      keyword: keyword.value,
      page: page.value,
      pageSize: pageSize.value
    }
  });
  console.log('产品列表数据:', res);
  // 兼容两种返回格式：{data:[], total} 分页结构 / {data: []} 旧结构
  if (res && typeof res === 'object' && 'total' in res) {
    tableData.value = res.data || [];
    total.value = res.total || 0;
  } else {
    tableData.value = (res && res.data) ? res.data : [];
    total.value = tableData.value.length;
  }
};


//搜索
const handleSearch = () => {
    page.value = 1
    getTableData()
}

//重置搜索
const handleReset = () => {
    keyword.value = ''
    page.value = 1
    getTableData()
}

//页码变化
const handleCurrentChange = (p) => {
    page.value = p
    getTableData()
}

//每页条数变化
const handleSizeChange = (size) => {
    pageSize.value = size
    page.value = 1
    getTableData()
}

//删除回调(删除产品)
const handleDelete =async (item)=>{
    // console.log(item)
    await axios.delete(`/adminapi/product/list/${item._id}`)
    await getTableData()
}

//编辑回调
const handleEdit = (item)=>{
    router.push(`/mainbox/product-manage/editproduct/${item._id}`)
}
</script>
<style lang="scss" scoped>
.search-bar {
  margin-top: 20px;
  display: flex;
  align-items: center;
}

.el-table {
  margin-top: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

::v-deep .htmlcontent {
  img {
    max-width: 100%;
  }
}
</style>
