<!-- 通用个人信息组件 -->
<template>
  <div class="profile-info-container">
    <!-- 左侧头像区域 -->
    <div class="profile-avatar-section">
      <el-avatar :size="avatarSize" class="user-avatar" :src="avatarUrl">
        {{ username?.charAt(0).toUpperCase() || 'U' }}
      </el-avatar>
      <el-button type="primary" @click="triggerAvatarUpload" :disabled="!canUploadAvatar">
        {{ uploadButtonText }}
      </el-button>
      <input
        ref="fileInputRef"
        type="file"
        accept="image/*"
        style="display: none"
        @change="handleFileChange"
      />
    </div>
    
    <!-- 右侧信息表单区域 -->
    <div class="profile-form-section">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="isUsernameDisabled" placeholder="请输入用户名" />
        </el-form-item>
        
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio label="0">保密</el-radio>
            <el-radio label="1">男</el-radio>
            <el-radio label="2">女</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="个人简介" prop="introduction">
          <el-input
            v-model="form.introduction"
            type="textarea"
            :rows="3"
            placeholder="请输入个人简介"
          />
        </el-form-item>
        
        <!-- 角色显示（可选） -->
        <el-form-item v-if="showRole" label="角色">
          <el-tag :type="role === 1 ? 'danger' : 'info'">
            {{ role === 1 ? '管理员' : role === 2 ? '编辑' : '用户' }}
          </el-tag>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="submitForm" :loading="loading">{{ submitButtonText }}</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = withDefaults(defineProps({
  // 用户名
  username: {
    type: String,
    default: ''
  },
  // 性别
  gender: {
    type: [Number, String],
    default: 0
  },
  // 个人简介
  introduction: {
    type: String,
    default: ''
  },
  // 头像
  avatar: {
    type: String,
    default: ''
  },
  // 角色
  role: {
    type: Number,
    default: 0
  },
  // 头像尺寸
  avatarSize: {
    type: [Number, String],
    default: 100
  },
  // 上传按钮文字
  uploadButtonText: {
    type: String,
    default: '更换头像'
  },
  // 提交按钮文字
  submitButtonText: {
    type: String,
    default: '保存修改'
  },
  // 是否显示角色
  showRole: {
    type: Boolean,
    default: false
  },
  // 是否允许上传头像
  canUploadAvatar: {
    type: Boolean,
    default: true
  },
  // 是否禁用用户名编辑
  isUsernameDisabled: {
    type: Boolean,
    default: false
  },
  // 表单验证规则
  customRules: {
    type: Object,
    default: () => ({})
  },
  // 头像基础URL
  avatarBaseUrl: {
    type: String,
    default: 'http://localhost:3000'
  }
}), {})

const emit = defineEmits(['update-profile', 'upload-avatar', 'reset'])

// 表单引用
const formRef = ref()
const fileInputRef = ref()

// 加载状态
const loading = ref(false)

// 表单数据
const form = reactive({
  username: props.username,
  gender: Number(props.gender),
  introduction: props.introduction,
  avatar: props.avatar
})

// 监听props变化，更新表单数据
watch(() => props.username, (newVal) => {
  form.username = newVal
})

watch(() => props.gender, (newVal) => {
  form.gender = Number(newVal)
})

watch(() => props.introduction, (newVal) => {
  form.introduction = newVal
})

watch(() => props.avatar, (newVal) => {
  form.avatar = newVal
})

// 头像URL
const avatarUrl = computed(() => {
  if (!form.avatar) return ''
  return form.avatar.includes('blob') || form.avatar.includes('http') 
    ? form.avatar 
    : `${props.avatarBaseUrl}${form.avatar}`
})

// 合并验证规则
const rules = computed(() => {
  const baseRules = {
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    gender: [
      { required: true, message: '请选择性别', trigger: 'change' }
    ],
    introduction: [
      { max: 200, message: '个人简介长度不超过 200 个字符', trigger: 'blur' }
    ]
  }
  
  // 合并自定义规则
  return {
    ...baseRules,
    ...props.customRules
  }
})

// 触发头像上传
const triggerAvatarUpload = () => {
  fileInputRef.value?.click()
}

// 处理文件选择
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 预览图片
    const reader = new FileReader()
    reader.onload = (e) => {
      // 更新本地头像URL
      form.avatar = e.target.result
      // 触发上传事件
      emit('upload-avatar', file)
    }
    reader.readAsDataURL(file)
  }
  
  // 重置文件输入
  event.target.value = ''
}

// 提交表单
const submitForm = async () => {
  try {
    await formRef.value.validate()
    loading.value = true
    
    // 触发更新事件
    emit('update-profile', {
      username: form.username,
      gender: form.gender,
      introduction: form.introduction,
      avatar: form.avatar
    })
  } catch (error) {
    console.error('表单验证失败:', error)
    ElMessage.error('表单验证失败，请检查输入')
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  // 恢复初始值
  form.username = props.username
  form.gender = Number(props.gender)
  form.introduction = props.introduction
  form.avatar = props.avatar
  
  // 触发重置事件
  emit('reset')
}
</script>

<style scoped>
.profile-info-container {
  display: flex;
  gap: 50px;
  align-items: flex-start;
  padding: 20px 0;
}

.profile-avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.user-avatar {
  background-color: #409eff;
  font-size: 40px;
}

.profile-form-section {
  flex: 1;
  max-width: 600px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-info-container {
    flex-direction: column;
    gap: 30px;
    align-items: center;
  }
  
  .profile-form-section {
    width: 100%;
    max-width: 100%;
  }
}
</style>
