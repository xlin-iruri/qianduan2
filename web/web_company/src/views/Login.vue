<!-- 登录页面 · 深空主题 -->
<template>
    <div class="auth-page">
        <div class="auth-stars"></div>
        <div class="auth-shell">
            <!-- 左侧品牌区 -->
            <aside class="auth-brand">
                <div class="brand-eyebrow">CHINA AEROSPACE MODEL PLATFORM</div>
                <h1 class="brand-title"><span class="title-gradient">航天模型<br/>优选平台</span></h1>
                <p class="brand-tagline">让每一次仰望星空 · 都成为指尖的收藏</p>
                <ul class="brand-points">
                    <li><span class="dot"></span>精选 500+ 经典航天器模型</li>
                    <li><span class="dot"></span>30+ 专业品牌官方授权</li>
                    <li><span class="dot"></span>支持全球定位、顺丰保价配送</li>
                    <li><span class="dot"></span>24 小时智能客服在线</li>
                </ul>
                <div class="brand-badge">
                    <span class="badge-emoji">🚀</span>
                    <span>长征 · 天宫 · 嫦娥 · 北斗 · FAST</span>
                </div>
            </aside>

            <!-- 右侧表单区 -->
            <section class="auth-form-wrap">
                <div class="form-head">
                    <div class="form-eyebrow">WELCOME BACK</div>
                    <h2 class="form-title">欢迎回航 · 登录</h2>
                    <p class="form-sub">使用你的航天账号继续探索宇宙</p>
                </div>

                <el-form
                    :model="loginForm"
                    :rules="loginRules"
                    ref="loginFormRef"
                    class="auth-form"
                    autocomplete="off"
                    @submit.prevent="handleLogin"
                >
                    <!-- 隐藏的反自动填充占位 -->
                    <div style="position: absolute; opacity: 0; pointer-events: none;">
                        <input type="text" name="fake-username" autocomplete="username" />
                        <input type="password" name="fake-password" autocomplete="password" />
                    </div>

                    <el-form-item prop="username">
                        <el-input
                            v-model="loginForm.username"
                            placeholder="用户名"
                            size="large"
                            :prefix-icon="User"
                            autocomplete="one-time-code"
                            autocapitalize="none"
                            autocorrect="off"
                            spellcheck="false"
                        />
                    </el-form-item>
                    <el-form-item prop="password">
                        <el-input
                            v-model="loginForm.password"
                            type="password"
                            size="large"
                            placeholder="密码"
                            :prefix-icon="Lock"
                            show-password
                            autocomplete="new-password"
                            @keyup.enter="handleLogin"
                        />
                    </el-form-item>
                    <div class="form-options">
                        <span class="forgot" @click="goToResetPassword">忘记密码？</span>
                    </div>
                    <el-button
                        type="primary"
                        class="auth-btn"
                        size="large"
                        :loading="loading"
                        @click="handleLogin"
                    >
                        登 录 · 开启探索
                    </el-button>
                </el-form>

                <div class="form-foot">
                    <span>还没有账号？</span>
                    <el-button link @click="goToRegister">立即注册 →</el-button>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '../store'
import axios from '../util/axios.config'

const router = useRouter()
const userStore = useUserStore()
const loginFormRef = ref()
const loading = ref(false)

const loginForm = reactive({ username: '', password: '' })

onMounted(() => {
    setTimeout(() => {
        loginForm.username = ''
        loginForm.password = ''
    }, 500)
})

const loginRules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
    ]
}

const handleLogin = () => {
    loginFormRef.value.validate((valid) => {
        if (!valid) return
        loading.value = true
        axios.post('/webapi/user/login', loginForm)
            .then((data) => {
                if (data.code === '0' || data.ActionType === 'OK') {
                    ElMessage.success('登录成功')
                    const token = data.token || (data.data && data.data.token)
                    const realUserInfo = data.data || data
                    userStore.login({ userInfo: realUserInfo, token })
                    router.push('/')
                } else {
                    ElMessage.error(data.error || data.message || '登录失败')
                }
            })
            .catch((error) => {
                if (error.response) {
                    const errorData = error.response.data
                    ElMessage.error(errorData.error || errorData.message || '网络错误，请稍后重试')
                } else if (error.request) {
                    ElMessage.error('网络错误，服务器未响应')
                } else {
                    ElMessage.error('登录请求失败，请稍后重试')
                }
            })
            .finally(() => { loading.value = false })
    })
}

const goToRegister = () => router.push('/register')
const goToResetPassword = () => router.push('/resetPassword')
</script>

<style scoped lang="scss">
.auth-page {
    position: relative;
    min-height: calc(100vh - 59px);
    background:
        radial-gradient(ellipse 60% 50% at 80% 20%, rgba(78, 205, 196, 0.18) 0%, transparent 55%),
        radial-gradient(ellipse 50% 40% at 15% 80%, rgba(255, 107, 53, 0.14) 0%, transparent 55%),
        linear-gradient(180deg, #0a0e27 0%, #0b1530 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    overflow: hidden;
}
.auth-stars {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
        radial-gradient(2px 2px at 10% 20%, rgba(255,255,255,0.8), transparent 52%),
        radial-gradient(1.5px 1.5px at 32% 72%, rgba(255,255,255,0.7), transparent 52%),
        radial-gradient(1px 1px at 48% 18%, rgba(255,255,255,0.5), transparent 52%),
        radial-gradient(2px 2px at 61% 58%, rgba(255,255,255,0.85), transparent 52%),
        radial-gradient(1px 1px at 78% 30%, rgba(255,255,255,0.5), transparent 52%),
        radial-gradient(1.5px 1.5px at 87% 80%, rgba(255,255,255,0.75), transparent 52%),
        radial-gradient(1px 1px at 94% 46%, rgba(255,255,255,0.6), transparent 52%);
    opacity: .8;
}

.auth-shell {
    position: relative;
    width: 100%;
    max-width: 1040px;
    min-height: 560px;
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    background: rgba(17, 40, 88, 0.55);
    backdrop-filter: blur(14px) saturate(1.1);
    border: 1px solid rgba(78, 205, 196, 0.15);
    border-radius: 24px;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    z-index: 1;
}

/* ========== 左侧品牌 ========== */
.auth-brand {
    padding: 56px 48px;
    background:
        radial-gradient(circle at 30% 30%, rgba(78, 205, 196, 0.18), transparent 60%),
        linear-gradient(160deg, #112858 0%, #0b1530 100%);
    border-right: 1px solid rgba(255, 255, 255, 0.05);
    position: relative;
    display: flex;
    flex-direction: column;
    color: #cbd5e1;
}
.brand-eyebrow {
    font-size: 11px;
    letter-spacing: 6px;
    color: #4ecdc4;
    font-weight: 600;
    margin-bottom: 22px;
}
.brand-title {
    font-size: 44px;
    font-weight: 800;
    line-height: 1.15;
    margin: 0 0 20px;
    letter-spacing: 3px;
}
.title-gradient {
    background: linear-gradient(135deg, #ffffff 0%, #4ecdc4 55%, #ffd166 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
}
.brand-tagline {
    font-size: 15px;
    color: #94a3b8;
    margin: 0 0 36px;
    letter-spacing: 2px;
}
.brand-points {
    list-style: none;
    padding: 0;
    margin: 0 0 auto;
    li {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 14px;
        color: #cbd5e1;
        padding: 10px 0;
        letter-spacing: .5px;
    }
    .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: linear-gradient(135deg, #4ecdc4, #ffd166);
        box-shadow: 0 0 10px rgba(78, 205, 196, 0.5);
        flex: none;
    }
}
.brand-badge {
    margin-top: 40px;
    padding: 14px 18px;
    background: rgba(11, 21, 48, 0.6);
    border: 1px solid rgba(78, 205, 196, 0.2);
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #e2e8f0;
    font-size: 13px;
    letter-spacing: 2px;
    .badge-emoji { font-size: 22px; }
}

/* ========== 右侧表单 ========== */
.auth-form-wrap {
    padding: 64px 56px 48px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    background: rgba(11, 21, 48, 0.3);
}
.form-head { margin-bottom: 32px; }
.form-eyebrow {
    font-size: 11px;
    letter-spacing: 6px;
    color: #4ecdc4;
    font-weight: 600;
    margin-bottom: 10px;
}
.form-title {
    color: #fff;
    font-size: 28px;
    font-weight: 800;
    margin: 0 0 8px;
    letter-spacing: 2px;
}
.form-sub {
    color: #94a3b8;
    font-size: 13px;
    margin: 0;
    letter-spacing: 1px;
}

.auth-form { padding-top: 8px; }
:deep(.auth-form .el-form-item) { margin-bottom: 22px; }
:deep(.auth-form .el-input__wrapper) {
    background: rgba(11, 21, 48, 0.7) !important;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset !important;
    border-radius: 12px;
    padding: 6px 14px;
    transition: all .25s ease;
    &:hover, &.is-focus {
        box-shadow: 0 0 0 1px rgba(78, 205, 196, 0.5) inset,
                    0 8px 20px rgba(78, 205, 196, 0.12) !important;
    }
}
:deep(.auth-form .el-input__inner) {
    color: #fff !important;
    height: 42px;
    &::placeholder { color: #64748b; }
}
:deep(.auth-form .el-input__prefix-inner .el-icon) { color: #4ecdc4; font-size: 18px; }
:deep(.auth-form .el-form-item__error) { color: #ff6b35 !important; padding-left: 6px; }

.form-options {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 24px;
}
.forgot {
    color: #94a3b8;
    font-size: 13px;
    cursor: pointer;
    letter-spacing: 1px;
    &:hover { color: #4ecdc4; }
}

.auth-btn {
    width: 100%;
    height: 48px !important;
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%) !important;
    border: none !important;
    color: #fff !important;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 4px;
    border-radius: 12px !important;
    box-shadow: 0 10px 28px rgba(255, 107, 53, 0.35);
    transition: all .3s ease;
    &:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(255, 107, 53, 0.45); }
    &:active { transform: translateY(0); }
}

.form-foot {
    margin-top: 28px;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    color: #94a3b8;
    font-size: 13px;
    letter-spacing: 1px;
}
:deep(.form-foot .el-button--link) {
    color: #4ecdc4 !important;
    font-weight: 600;
    letter-spacing: 2px;
    &:hover { color: #ffd166 !important; }
}

/* ========== 响应式 ========== */
@media (max-width: 880px) {
    .auth-shell {
        grid-template-columns: 1fr;
        max-width: 500px;
    }
    .auth-brand {
        padding: 36px 28px;
        border-right: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        .brand-title { font-size: 32px; }
        .brand-points li { padding: 6px 0; font-size: 13px; }
        .brand-badge { margin-top: 24px; }
    }
    .auth-form-wrap { padding: 36px 28px; }
}
</style>
