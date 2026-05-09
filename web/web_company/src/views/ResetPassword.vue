<!-- 忘记密码页面 -->
<template>
    <div class="reset-container">
        <el-card class="reset-card">
            <template #header>
                <div class="card-header">
                    <h2>忘记密码</h2>
                    <p>请输入您的账号和新密码</p>
                </div>
            </template>
            <el-form :model="resetForm" :rules="resetRules" ref="resetFormRef" class="reset-form">
                <el-form-item prop="username">
                    <el-input
                        v-model="resetForm.username"
                        placeholder="请输入您的账号"
                        prefix-icon="User"
                    ></el-input>
                </el-form-item>
                <el-form-item prop="newPassword">
                    <el-input
                        v-model="resetForm.newPassword"
                        type="password"
                        placeholder="请输入新密码"
                        prefix-icon="Lock"
                        show-password
                    ></el-input>
                </el-form-item>
                <el-form-item prop="confirmPassword">
                    <el-input
                        v-model="resetForm.confirmPassword"
                        type="password"
                        placeholder="请再次输入新密码"
                        prefix-icon="Lock"
                        show-password
                    ></el-input>
                </el-form-item>
                <div class="password-tips">
                    <p>密码要求：</p>
                    <ul>
                        <li>长度在6-20个字符之间</li>
                        <li>包含字母和数字</li>
                        <li>建议使用大小写字母、数字和特殊字符组合</li>
                    </ul>
                </div>
                <el-form-item>
                    <el-button type="primary" @click="handleReset" class="reset-button" :loading="loading">确认重置</el-button>
                </el-form-item>
                <div class="back-link">
                    <el-button type="text" @click="goBack">返回登录</el-button>
                </div>
            </el-form>
        </el-card>
    </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from '../util/axios.config'

const router = useRouter()
const resetFormRef = ref()
const loading = ref(false)

// 重置密码表单数据
const resetForm = reactive({
    username: '',
    newPassword: '',
    confirmPassword: ''
})

// 表单验证规则
const resetRules = {
    username: [
        { required: true, message: '请输入您的账号', trigger: 'blur' },
        { min: 3, max: 20, message: '账号长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    newPassword: [
        { required: true, message: '请输入新密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
    ],
    confirmPassword: [
        { required: true, message: '请再次输入新密码', trigger: 'blur' },
        { validator: (rule, value, callback) => {
            if (value !== resetForm.newPassword) {
                callback(new Error('两次输入密码不一致'))
            } else {
                callback()
            }
        }, trigger: 'blur' }
    ]
}

// 处理密码重置
const handleReset = () => {
    resetFormRef.value.validate((valid) => {
        if (valid) {
            loading.value = true
            // 发送重置密码请求
            axios.post('/webapi/user/forgotPassword', {
                username: resetForm.username,
                newPassword: resetForm.newPassword
            })
            .then((response) => {
                if (response.data.ActionType === 'OK') {
                    ElMessage.success('密码重置成功，请使用新密码登录')
                    // 重置成功后跳转到登录页面
                    router.push('/login')
                } else {
                    ElMessage.error(response.data.error || '密码重置失败')
                }
            })
            .catch((error) => {
                ElMessage.error('网络错误，请稍后重试')
                console.error('密码重置失败:', error)
            })
            .finally(() => {
                loading.value = false
            })
        }
    })
}

// 返回登录页面
const goBack = () => {
    router.push('/login')
}
</script>

<style scoped lang="scss">
.reset-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: calc(100vh - 59px);
    background-color: #f5f7fa;
    padding: 20px;
}

.reset-card {
    width: 100%;
    max-width: 450px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
    text-align: center;
    
    h2 {
        margin-bottom: 5px;
        color: #333;
    }
    
    p {
        color: #909399;
        font-size: 14px;
    }
}

.reset-form {
    padding: 20px 0;
}

.password-tips {
    margin: 20px 0;
    padding: 15px;
    background-color: #f0f9eb;
    border: 1px solid #e1f3d8;
    border-radius: 4px;
    
    p {
        margin: 0 0 10px 0;
        font-weight: bold;
        color: #67c23a;
    }
    
    ul {
        margin: 0;
        padding-left: 20px;
        
        li {
            color: #67c23a;
            font-size: 14px;
            margin-bottom: 5px;
        }
    }
}

.reset-button {
    width: 100%;
    height: 40px;
}

.back-link {
    text-align: center;
    margin-top: 15px;
}
</style>