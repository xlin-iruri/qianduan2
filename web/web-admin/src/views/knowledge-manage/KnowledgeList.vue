<template>
  <div class="knowledge-container">
    <el-page-header content="知识库管理" icon="" title="智能客服" />

    <el-card class="stats-card">
      <template #header>
        <div class="card-header">
          <span>知识库统计</span>
          <el-button type="primary" @click="showUploadDialog = true">
            <el-icon><Upload /></el-icon>
            上传文档
          </el-button>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value">{{ stats.documents.total }}</div>
            <div class="stat-label">文档总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value success">{{ stats.documents.completed }}</div>
            <div class="stat-label">处理完成</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value warning">{{ stats.documents.processing }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value info">{{ stats.documents.pending }}</div>
            <div class="stat-label">等待处理</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value danger">{{ stats.documents.failed }}</div>
            <div class="stat-label">处理失败</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-item">
            <div class="stat-value primary">{{ stats.vectors.total }}</div>
            <div class="stat-label">向量数量</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-card class="list-card">
      <template #header>
        <div class="card-header">
          <span>文档列表</span>
          <el-select v-model="filterStatus" placeholder="筛选状态" clearable style="width: 150px" @change="loadDocuments">
            <el-option label="全部" value="" />
            <el-option label="处理完成" value="completed" />
            <el-option label="处理中" value="processing" />
            <el-option label="等待处理" value="pending" />
            <el-option label="处理失败" value="failed" />
          </el-select>
        </div>
      </template>

      <el-table :data="documents" v-loading="loading" stripe>
        <el-table-column prop="title" label="文档标题" min-width="200">
          <template #default="{ row }">
            <div class="doc-title">
              <el-icon :class="['file-icon', row.fileType]">
                <Document />
              </el-icon>
              <span>{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="fileType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.fileType.toUpperCase() }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fileSize" label="大小" width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="processProgress" label="进度" width="150">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.processProgress" 
              :status="getProgressStatus(row.status)"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        <el-table-column prop="chunkCount" label="分块数" width="80" />
        <el-table-column prop="createdAt" label="上传时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button 
              type="primary" 
              size="small" 
              link
              @click="viewDocument(row)"
            >
              查看
            </el-button>
            <el-button 
              type="warning" 
              size="small" 
              link
              @click="reprocessDocument(row)"
              :disabled="row.status !== 'failed'"
            >
              重新处理
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              link
              @click="deleteDocument(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.limit"
        :total="pagination.total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadDocuments"
        @current-change="loadDocuments"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="showUploadDialog" title="上传知识库文档" width="500px">
      <el-form :model="uploadForm" label-width="80px">
        <el-form-item label="文档标题">
          <el-input v-model="uploadForm.title" placeholder="可选，默认使用文件名" />
        </el-form-item>
        <el-form-item label="选择文件">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :limit="1"
            :on-change="handleFileChange"
            :on-exceed="handleExceed"
            accept=".txt,.md,.markdown,.pdf,.doc,.docx,.html,.htm,.json"
            drag
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 TXT、Markdown、PDF、Word、HTML、JSON 格式，最大 50MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showUploadDialog = false">取消</el-button>
        <el-button type="primary" @click="uploadDocument" :loading="uploading">
          上传
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="showDetailDialog" title="文档详情" width="600px">
      <el-descriptions :column="2" border v-if="currentDocument">
        <el-descriptions-item label="文档标题" :span="2">{{ currentDocument.title }}</el-descriptions-item>
        <el-descriptions-item label="文件类型">{{ currentDocument.fileType?.toUpperCase() }}</el-descriptions-item>
        <el-descriptions-item label="文件大小">{{ formatFileSize(currentDocument.fileSize) }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusType(currentDocument.status)">
            {{ getStatusText(currentDocument.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理进度">{{ currentDocument.processProgress }}%</el-descriptions-item>
        <el-descriptions-item label="分块数量">{{ currentDocument.chunkCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="向量数量">{{ currentDocument.vectorCount || 0 }}</el-descriptions-item>
        <el-descriptions-item label="上传时间" :span="2">{{ formatDate(currentDocument.createdAt) }}</el-descriptions-item>
        <el-descriptions-item label="处理信息" :span="2" v-if="currentDocument.processMessage">
          {{ currentDocument.processMessage }}
        </el-descriptions-item>
        <el-descriptions-item label="MD5" :span="2">{{ currentDocument.md5Hash }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Upload, Document, UploadFilled } from '@element-plus/icons-vue';
import service from '@/util/axios.config';

const loading = ref(false);
const uploading = ref(false);
const showUploadDialog = ref(false);
const showDetailDialog = ref(false);
const currentDocument = ref(null);
const uploadRef = ref(null);
const filterStatus = ref('');

const stats = reactive({
  documents: {
    total: 0,
    completed: 0,
    processing: 0,
    pending: 0,
    failed: 0
  },
  vectors: {
    total: 0
  }
});

const documents = ref([]);
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0
});

const uploadForm = reactive({
  title: '',
  file: null
});

let refreshTimer = null;

const loadStats = async () => {
  try {
    const res = await service.get('/api/admin/knowledge/stats');
    if (res.code === 200) {
      Object.assign(stats, res.data);
    }
  } catch (error) {
    console.error('加载统计信息失败:', error);
  }
};

const loadDocuments = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit
    };
    if (filterStatus.value) {
      params.status = filterStatus.value;
    }
    
    const res = await service.get('/api/admin/knowledge/documents', { params });
    if (res.code === 200) {
      documents.value = res.data.list;
      pagination.total = res.data.pagination.total;
    }
  } catch (error) {
    console.error('加载文档列表失败:', error);
    ElMessage.error('加载文档列表失败');
  } finally {
    loading.value = false;
  }
};

const handleFileChange = (file) => {
  uploadForm.file = file.raw;
};

const handleExceed = () => {
  ElMessage.warning('一次只能上传一个文件');
};

const uploadDocument = async () => {
  if (!uploadForm.file) {
    ElMessage.warning('请选择要上传的文件');
    return;
  }

  uploading.value = true;
  try {
    const formData = new FormData();
    formData.append('document', uploadForm.file);
    if (uploadForm.title) {
      formData.append('title', uploadForm.title);
    }

    const res = await service.post('/api/admin/knowledge/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    if (res.code === 200) {
      ElMessage.success('文档上传成功，正在处理中');
      showUploadDialog.value = false;
      uploadForm.title = '';
      uploadForm.file = null;
      uploadRef.value?.clearFiles();
      loadDocuments();
      loadStats();
    } else if (res.code === 409) {
      ElMessage.warning('该文档已存在');
    } else {
      ElMessage.error(res.message || '上传失败');
    }
  } catch (error) {
    console.error('上传文档失败:', error);
    ElMessage.error('上传文档失败');
  } finally {
    uploading.value = false;
  }
};

const viewDocument = (doc) => {
  currentDocument.value = doc;
  showDetailDialog.value = true;
};

const reprocessDocument = async (doc) => {
  try {
    await ElMessageBox.confirm('确定要重新处理该文档吗？', '提示', {
      type: 'warning'
    });
    
    const res = await service.post(`/api/admin/knowledge/documents/${doc._id}/reprocess`);
    if (res.code === 200) {
      ElMessage.success('已开始重新处理');
      loadDocuments();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重新处理失败:', error);
      ElMessage.error('重新处理失败');
    }
  }
};

const deleteDocument = async (doc) => {
  try {
    await ElMessageBox.confirm('确定要删除该文档吗？删除后无法恢复！', '警告', {
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消'
    });
    
    const res = await service.delete(`/api/admin/knowledge/documents/${doc._id}`);
    if (res.code === 200) {
      ElMessage.success('删除成功');
      loadDocuments();
      loadStats();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除文档失败:', error);
      ElMessage.error('删除文档失败');
    }
  }
};

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const getStatusType = (status) => {
  const types = {
    completed: 'success',
    processing: 'warning',
    pending: 'info',
    failed: 'danger'
  };
  return types[status] || 'info';
};

const getStatusText = (status) => {
  const texts = {
    completed: '处理完成',
    processing: '处理中',
    pending: '等待处理',
    failed: '处理失败'
  };
  return texts[status] || status;
};

const getProgressStatus = (status) => {
  if (status === 'completed') return 'success';
  if (status === 'failed') return 'exception';
  return null;
};

const startAutoRefresh = () => {
  refreshTimer = setInterval(() => {
    const hasProcessing = documents.value.some(doc => 
      doc.status === 'processing' || doc.status === 'pending'
    );
    if (hasProcessing) {
      loadDocuments();
      loadStats();
    }
  }, 5000);
};

const stopAutoRefresh = () => {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
};

onMounted(() => {
  loadStats();
  loadDocuments();
  startAutoRefresh();
});

onUnmounted(() => {
  stopAutoRefresh();
});
</script>

<style lang="scss" scoped>
.knowledge-container {
  padding: 20px;
}

.stats-card {
  margin-top: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.stat-item {
  text-align: center;
  padding: 10px;
  
  .stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #409eff;
    
    &.success { color: #67c23a; }
    &.warning { color: #e6a23c; }
    &.info { color: #909399; }
    &.danger { color: #f56c6c; }
    &.primary { color: #409eff; }
  }
  
  .stat-label {
    font-size: 14px;
    color: #909399;
    margin-top: 5px;
  }
}

.list-card {
  margin-top: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.doc-title {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .file-icon {
    font-size: 18px;
    color: #409eff;
    
    &.pdf { color: #f56c6c; }
    &.doc, &.docx { color: #409eff; }
    &.txt { color: #67c23a; }
    &.md, &.markdown { color: #e6a23c; }
    &.html, &.htm { color: #f56c6c; }
    &.json { color: #909399; }
  }
}

:deep(.el-upload-dragger) {
  padding: 30px;
}

:deep(.el-pagination) {
  display: flex;
}
</style>
