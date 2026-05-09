<!-- 首页 Hero 全屏区：4 图轮播 + 渐变遮罩 + 标题副标题 + 双 CTA -->
<template>
    <section class="hero">
        <el-carousel :height="height" :interval="5000" arrow="hover" indicator-position="none">
            <el-carousel-item :key="1">
                <div class="hero-slide" :style="{backgroundImage:`url(${require('@/assets/home1.png')})`}"></div>
            </el-carousel-item>
            <el-carousel-item :key="2">
                <div class="hero-slide" :style="{backgroundImage:`url(${require('@/assets/home2.png')})`}"></div>
            </el-carousel-item>
            <el-carousel-item :key="3">
                <div class="hero-slide" :style="{backgroundImage:`url(${require('@/assets/home3.png')})`}"></div>
            </el-carousel-item>
            <el-carousel-item :key="4">
                <div class="hero-slide" :style="{backgroundImage:`url(${require('@/assets/home4.jpg')})`}"></div>
            </el-carousel-item>
        </el-carousel>
        <div class="hero-overlay"></div>
        <div class="hero-content">
            <h1 class="hero-title">航天模型优选平台</h1>
            <p class="hero-subtitle">探索宇宙奥秘 · 收藏飞天艺术</p>
            <div class="hero-ctas">
                <el-button type="primary" size="large" class="cta-primary" @click="$emit('shop')">立即选购</el-button>
                <el-button size="large" class="cta-secondary" @click="$emit('more')">了解更多</el-button>
            </div>
        </div>
    </section>
</template>

<script setup>
defineProps({
    height: { type: String, default: 'calc(100vh - 59px)' }
})
defineEmits(['shop', 'more'])
</script>

<style scoped lang="scss">
.hero {
    position: relative;
    width: 100%;
}
.hero :deep(.el-carousel) { width: 100%; }
.hero-slide {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
}
.hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(11,21,48,0.65) 0%, rgba(17,40,88,0.3) 50%, rgba(11,21,48,0.7) 100%);
    pointer-events: none;
    z-index: 2;
}
.hero-content {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    z-index: 3;
    width: 90%;
    max-width: 900px;
    animation: fadeInUp 1s ease both;
}
.hero-title {
    font-size: 64px;
    font-weight: 700;
    color: #fff;
    letter-spacing: 4px;
    margin: 0 0 18px;
    text-shadow: 0 4px 24px rgba(0,0,0,0.5);
}
.hero-subtitle {
    font-size: 22px;
    color: #cbd5e1;
    letter-spacing: 6px;
    margin: 0 0 40px;
}
.hero-ctas {
    display: flex;
    gap: 20px;
    justify-content: center;
    flex-wrap: wrap;
}
.cta-primary {
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%);
    border: none;
    color: #fff;
    padding: 16px 42px;
    font-size: 17px;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(255,107,53,0.4);
    &:hover { transform: translateY(-2px); }
}
.cta-secondary {
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.4);
    color: #fff;
    padding: 16px 42px;
    font-size: 17px;
    backdrop-filter: blur(8px);
    &:hover {
        background: rgba(255,255,255,0.2);
        color: #fff;
        border-color: #fff;
    }
}
@keyframes fadeInUp {
    from { opacity: 0; transform: translate(-50%, -40%); }
    to { opacity: 1; transform: translate(-50%, -50%); }
}
@media (max-width: 768px) {
    .hero-title { font-size: 40px; letter-spacing: 2px; }
    .hero-subtitle { font-size: 16px; letter-spacing: 3px; }
}
</style>
