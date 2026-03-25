<!-- 通用上传组件 -->
<template>
  <el-upload
    :class="['upload-component', { 'avatar-uploader': type === 'avatar' }]"
    :action="uploadUrl"
    :show-file-list="false"
    :auto-upload="autoUpload"
    :on-change="handleChange"
    :on-success="handleSuccess"
    :on-error="handleError"
    :headers="headers"
  >
    <img
      v-if="modelValue"
      :src="displayUrl"
      :class="['upload-image', { 'avatar': type === 'avatar' }]"
    />
    <el-icon
      v-else
      :class="['upload-icon', { 'avatar-uploader-icon': type === 'avatar' }]"
    >
      <Plus />
    </el-icon>
  </el-upload>
</template>

<script setup>
import { Plus } from '@element-plus/icons-vue'
import { defineEmits, defineProps, computed, ref } from 'vue'
import { ElMessage } from 'element-plus'

const props = withDefaults(defineProps({
  // 上传类型：avatar（头像）或 file（文件）
  type: {
    type: String,
    default: 'file'
  },
  // 绑定值
  modelValue: {
    type: String,
    default: ''
  },
  // 上传URL
  uploadUrl: {
    type: String,
    default: 'http://localhost:3000/webapi/upload'
  },
  // 是否自动上传
  autoUpload: {
    type: Boolean,
    default: false
  },
  // 请求头
  headers: {
    type: Object,
    default: () => ({})
  }
}), {})

const emit = defineEmits(['update:modelValue', 'success', 'error', 'change'])

// 显示URL
const displayUrl = computed(() => {
  if (!props.modelValue) return ''
  return props.modelValue.includes('blob') 
    ? props.modelValue 
    : `http://localhost:3000${props.modelValue}`
})

// 文件选择变化
const handleChange = (file) => {
  emit('change', file.raw)
  
  // 如果自动上传，组件会自动处理
  // 否则需要手动上传
}

// 上传成功
const handleSuccess = (response) => {
  if (response.ActionType === 'OK') {
    const fileUrl = response.data
    emit('update:modelValue', fileUrl)
    emit('success', fileUrl)
    ElMessage.success('上传成功')
  } else {
    ElMessage.error(response.error || '上传失败')
    emit('error', response.error || '上传失败')
  }
}

// 上传失败
const handleError = (error) => {
  ElMessage.error('上传失败，请检查网络')
  emit('error', error)
}
</script>

<style lang="scss" scoped>
.upload-component {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  
  &:hover {
    border-color: var(--el-color-primary);
  }
}

.upload-icon {
  font-size: 28px;
  color: #8c939d;
  width: 120px;
  height: 120px;
  text-align: center;
  line-height: 120px;
}

.upload-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
}

/* 头像上传样式 */
.avatar-uploader {
  width: 178px;
  height: 178px;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-uploader .avatar-uploader-icon {
  width: 178px;
  height: 178px;
  line-height: 178px;
  font-size: 32px;
}

.avatar-uploader .avatar {
  width: 178px;
  height: 178px;
  border-radius: 50%;
}
</style>
