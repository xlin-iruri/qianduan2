<!-- 注册页面 · 深空主题 -->
<template>
    <div class="auth-page">
        <div class="auth-stars"></div>
        <div class="auth-shell">
            <!-- 左侧品牌区 -->
            <aside class="auth-brand">
                <div class="brand-eyebrow">JOIN THE MISSION</div>
                <h1 class="brand-title"><span class="title-gradient">加入航天<br/>爱好者社群</span></h1>
                <p class="brand-tagline">创建账号 · 和万千藏家一起收藏飞天艺术</p>
                <ul class="brand-points">
                    <li><span class="dot"></span>新用户享首单 9 折优惠券</li>
                    <li><span class="dot"></span>收藏心仪模型 · 价格变动提醒</li>
                    <li><span class="dot"></span>历史订单 · 收货地址集中管理</li>
                    <li><span class="dot"></span>专属客服 · 航天知识问答</li>
                </ul>
                <div class="brand-badge">
                    <span class="badge-emoji">🛰️</span>
                    <span>已有 20 000+ 航天爱好者加入</span>
                </div>
            </aside>

            <!-- 右侧表单区 -->
            <section class="auth-form-wrap">
                <div class="form-head">
                    <div class="form-eyebrow">CREATE ACCOUNT</div>
                    <h2 class="form-title">注 册 · 启 航</h2>
                    <p class="form-sub">只需 30 秒 · 即刻拥有你的太空手册</p>
                </div>

                <el-form
                    :model="registerForm"
                    :rules="registerRules"
                    ref="registerFormRef"
                    class="auth-form"
                    autocomplete="off"
                    @submit.prevent="handleRegister"
                >
                    <div style="position: absolute; opacity: 0; pointer-events: none;">
                        <input type="text" name="fake-username" autocomplete="username" />
                        <input type="password" name="fake-password" autocomplete="password" />
                    </div>

                    <el-form-item prop="username">
                        <el-input
                            v-model="registerForm.username"
                            placeholder="用户名（3-20 字符）"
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
                            v-model="registerForm.password"
                            type="password"
                            size="large"
                            placeholder="密码（6-20 字符）"
                            :prefix-icon="Lock"
                            show-password
                            autocomplete="new-password"
                        />
                    </el-form-item>
                    <el-form-item prop="agreement" class="agreement-item">
                        <div class="agreement">
                            <el-checkbox v-model="registerForm.agreement">
                                我已阅读并同意
                            </el-checkbox>
                            <el-button link>《用户协议》</el-button>
                            <span>和</span>
                            <el-button link>《隐私政策》</el-button>
                        </div>
                    </el-form-item>
                    <el-button
                        type="primary"
                        class="auth-btn"
                        size="large"
                        :loading="loading"
                        @click="handleRegister"
                    >
                        创 建 账 号
                    </el-button>
                </el-form>

                <div class="form-foot">
                    <span>已有账号？</span>
                    <el-button link @click="goToLogin">立即登录 →</el-button>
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
import axios from '../util/axios.config'

const router = useRouter()
const registerFormRef = ref()
const loading = ref(false)

const registerForm = reactive({ username: '', password: '', agreement: false })

onMounted(() => {
    setTimeout(() => {
        registerForm.username = ''
        registerForm.password = ''
        registerForm.agreement = false
    }, 500)
})

const registerRules = {
    username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
    ],
    password: [
        { required: true, message: '请输入密码', trigger: 'blur' },
        { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
    ],
    agreement: [
        {
            validator: (rule, value, callback) => {
                if (!value) callback(new Error('请阅读并同意用户协议和隐私政策'))
                else callback()
            },
            trigger: 'change'
        }
    ]
}

const handleRegister = () => {
    registerFormRef.value.validate((valid) => {
        if (!valid) return
        loading.value = true
        const payload = {
            username: registerForm.username,
            password: registerForm.password
        }
        axios.post('/webapi/user/register', payload)
            .then((response) => {
                if (response.code === '0' || response.ActionType === 'OK') {
                    ElMessage.success('注册成功')
                    router.push('/login')
                } else {
                    ElMessage.error(response.error || response.message || '注册失败')
                }
            })
            .catch((error) => {
                if (error.response) {
                    const errorData = error.response.data
                    ElMessage.error(`注册失败：${errorData.error || errorData.message || '未知错误'}`)
                } else if (error.request) {
                    ElMessage.error('网络错误，服务器未响应')
                } else {
                    ElMessage.error(`请求错误：${error.message}`)
                }
            })
            .finally(() => { loading.value = false })
    })
}

const goToLogin = () => router.push('/login')
</script>

<style scoped lang="scss">
.auth-page {
    position: relative;
    min-height: calc(100vh - 59px);
    background:
        radial-gradient(ellipse 60% 50% at 20% 30%, rgba(167, 139, 250, 0.16) 0%, transparent 55%),
        radial-gradient(ellipse 50% 40% at 85% 70%, rgba(255, 209, 102, 0.14) 0%, transparent 55%),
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
        radial-gradient(2px 2px at 14% 24%, rgba(255,255,255,0.8), transparent 52%),
        radial-gradient(1.5px 1.5px at 28% 76%, rgba(255,255,255,0.7), transparent 52%),
        radial-gradient(1px 1px at 42% 14%, rgba(255,255,255,0.5), transparent 52%),
        radial-gradient(2px 2px at 57% 62%, rgba(255,255,255,0.85), transparent 52%),
        radial-gradient(1px 1px at 72% 34%, rgba(255,255,255,0.55), transparent 52%),
        radial-gradient(1.5px 1.5px at 83% 82%, rgba(255,255,255,0.75), transparent 52%),
        radial-gradient(1px 1px at 91% 48%, rgba(255,255,255,0.6), transparent 52%);
    opacity: .8;
}

.auth-shell {
    position: relative;
    width: 100%;
    max-width: 1040px;
    min-height: 580px;
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    background: rgba(17, 40, 88, 0.55);
    backdrop-filter: blur(14px) saturate(1.1);
    border: 1px solid rgba(167, 139, 250, 0.18);
    border-radius: 24px;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    z-index: 1;
}

/* ========== 左侧品牌 ========== */
.auth-brand {
    padding: 56px 48px;
    background:
        radial-gradient(circle at 30% 30%, rgba(167, 139, 250, 0.18), transparent 60%),
        linear-gradient(160deg, #112858 0%, #0b1530 100%);
    border-right: 1px solid rgba(255, 255, 255, 0.05);
    display: flex;
    flex-direction: column;
    color: #cbd5e1;
}
.brand-eyebrow {
    font-size: 11px;
    letter-spacing: 6px;
    color: #a78bfa;
    font-weight: 600;
    margin-bottom: 22px;
}
.brand-title {
    font-size: 42px;
    font-weight: 800;
    line-height: 1.15;
    margin: 0 0 20px;
    letter-spacing: 3px;
}
.title-gradient {
    background: linear-gradient(135deg, #ffffff 0%, #a78bfa 55%, #ffd166 100%);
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
        background: linear-gradient(135deg, #a78bfa, #ffd166);
        box-shadow: 0 0 10px rgba(167, 139, 250, 0.5);
        flex: none;
    }
}
.brand-badge {
    margin-top: 40px;
    padding: 14px 18px;
    background: rgba(11, 21, 48, 0.6);
    border: 1px solid rgba(167, 139, 250, 0.25);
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
    color: #a78bfa;
    font-weight: 600;
    margin-bottom: 10px;
}
.form-title {
    color: #fff;
    font-size: 28px;
    font-weight: 800;
    margin: 0 0 8px;
    letter-spacing: 4px;
}
.form-sub {
    color: #94a3b8;
    font-size: 13px;
    margin: 0;
    letter-spacing: 1px;
}

.auth-form { padding-top: 8px; }
:deep(.auth-form .el-form-item) { margin-bottom: 20px; }
:deep(.auth-form .el-input__wrapper) {
    background: rgba(11, 21, 48, 0.7) !important;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset !important;
    border-radius: 12px;
    padding: 6px 14px;
    transition: all .25s ease;
    &:hover, &.is-focus {
        box-shadow: 0 0 0 1px rgba(167, 139, 250, 0.5) inset,
                    0 8px 20px rgba(167, 139, 250, 0.12) !important;
    }
}
:deep(.auth-form .el-input__inner) {
    color: #fff !important;
    height: 42px;
    &::placeholder { color: #64748b; }
}
:deep(.auth-form .el-input__prefix-inner .el-icon) { color: #a78bfa; font-size: 18px; }
:deep(.auth-form .el-form-item__error) { color: #ff6b35 !important; padding-left: 6px; }

.agreement {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    color: #94a3b8;
    font-size: 13px;
    letter-spacing: 1px;
    span { margin: 0 2px; }
}
:deep(.agreement .el-checkbox__label) { color: #cbd5e1 !important; font-size: 13px; letter-spacing: 1px; }
:deep(.agreement .el-checkbox__inner) {
    background: rgba(11, 21, 48, 0.7);
    border-color: rgba(167, 139, 250, 0.4);
}
:deep(.agreement .el-checkbox.is-checked .el-checkbox__inner) {
    background: #a78bfa;
    border-color: #a78bfa;
}
:deep(.agreement .el-button--link) { color: #a78bfa !important; padding: 0; }

.auth-btn {
    width: 100%;
    height: 48px !important;
    background: linear-gradient(135deg, #a78bfa 0%, #ff6b35 100%) !important;
    border: none !important;
    color: #fff !important;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 6px;
    border-radius: 12px !important;
    box-shadow: 0 10px 28px rgba(167, 139, 250, 0.35);
    transition: all .3s ease;
    margin-top: 4px;
    &:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(167, 139, 250, 0.45); }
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
    color: #a78bfa !important;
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
        .brand-title { font-size: 30px; }
        .brand-points li { padding: 6px 0; font-size: 13px; }
        .brand-badge { margin-top: 24px; }
    }
    .auth-form-wrap { padding: 36px 28px; }
}
</style>
