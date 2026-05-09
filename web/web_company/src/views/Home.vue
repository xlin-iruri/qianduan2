<!-- 首页 - 航天主题电商 -->
<template>
    <div class="home-page">
        <!-- 品牌顶部横幅 -->
        <section class="brand-banner">
            <div class="banner-stars"></div>
            <div class="banner-inner">
                <p class="banner-eyebrow">CHINA AEROSPACE MODEL PLATFORM</p>
                <h1 class="banner-title">
                    <span class="title-gradient">航天模型优选平台</span>
                </h1>
                <p class="banner-tagline">让每一次仰望星空 · 都成为指尖的收藏</p>
                <div class="banner-stats">
                    <div class="stat-item">
                        <div class="stat-icon">🛰️</div>
                        <div class="stat-num">70<sup>年</sup></div>
                        <div class="stat-label">中国航天 · 1956—今</div>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                        <div class="stat-icon">🚀</div>
                        <div class="stat-num">500<sup>+</sup></div>
                        <div class="stat-label">长征系列累计发射</div>
                    </div>
                    <div class="stat-divider"></div>
                    <div class="stat-item">
                        <div class="stat-icon">🌕</div>
                        <div class="stat-num">6<sup>次</sup></div>
                        <div class="stat-label">嫦娥探月任务</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 航天知识专栏 -->
        <section class="section">
            <div class="section-head">
                <h2 class="section-title"><span>🌌</span> 航天知识专栏</h2>
                <p class="section-subtitle">Space Knowledge · 探索宇宙的每一次启程</p>
            </div>
            <el-row :gutter="24">
                <el-col v-for="item in knowledgeList" :key="item.title" :xs="24" :sm="12" :md="8">
                    <div class="knowledge-card">
                        <div class="knowledge-emoji">{{ item.emoji }}</div>
                        <div class="knowledge-title">{{ item.title }}</div>
                        <div class="knowledge-summary">{{ item.summary }}</div>
                        <el-button class="knowledge-btn" plain @click.stop="openKnowledge(item)">阅读更多</el-button>
                    </div>
                </el-col>
            </el-row>
        </section>

        <!-- 按类别探索（改版） -->
        <section class="section section-category">
            <div class="section-head">
                <h2 class="section-title"><span>🧭</span> 按类别探索</h2>
                <p class="section-subtitle">Explore by Category · 五大主线 · 一眼见宇宙</p>
            </div>
            <el-row :gutter="24" class="category-row">
                <el-col
                    v-for="cat in categories"
                    :key="cat.key"
                    :xs="24" :sm="12" :md="8" :lg="cat.key === 'rocket' ? 24 : (cat.key === 'satellite' || cat.key === 'space_station') ? 12 : 12"
                >
                    <div
                        class="category-card-v2"
                        :class="{ hero: cat.key === 'rocket', wide: cat.key !== 'rocket' }"
                        :style="{'--accent': cat.color}"
                        @click="goCategory(cat.key)"
                    >
                        <div class="cc-glow"></div>
                        <div class="cc-emoji">{{ cat.emoji }}</div>
                        <div class="cc-text">
                            <div class="cc-en">{{ cat.en }}</div>
                            <div class="cc-name">{{ cat.name }}</div>
                            <div class="cc-desc">{{ cat.desc }}</div>
                        </div>
                        <div class="cc-arrow">→</div>
                    </div>
                </el-col>
            </el-row>
        </section>

        <!-- 每日推荐 -->
        <section class="section">
            <div class="section-head">
                <h2 class="section-title"><span>🎯</span> 每日推荐</h2>
                <p class="section-subtitle">Daily Pick · 每天一款心动好物</p>
            </div>
            <div v-if="dailyPick" class="daily-card" @click="goDetail(dailyPick._id)">
                <div class="daily-cover">
                    <el-image :src="dailyPick.cover" fit="cover" lazy>
                        <template #error><div class="image-error">🚀</div></template>
                    </el-image>
                    <div class="daily-ribbon">TODAY'S PICK</div>
                </div>
                <div class="daily-body">
                    <div class="daily-tag">★ 今日特别推荐</div>
                    <h3 class="daily-title">{{ dailyPick.title }}</h3>
                    <p class="daily-desc">{{ dailyPick.introduction }}</p>
                    <div class="daily-meta">
                        <span class="daily-price">¥{{ dailyPick.price }}</span>
                        <span class="daily-sub">累计售出 {{ dailyPick.sales || 0 }} 件</span>
                    </div>
                    <el-button type="primary" size="large" class="daily-btn" @click.stop="goDetail(dailyPick._id)">立即选购 →</el-button>
                </div>
            </div>
            <div v-else class="daily-skeleton"><el-skeleton :rows="4" animated /></div>
        </section>

        <!-- 热销榜 -->
        <section ref="hotSectionRef" class="section">
            <div class="section-head row-head">
                <h2 class="section-title"><span class="icon-flame">🔥</span> 热销榜</h2>
                <span class="section-more" @click="goMore('sales')">查看更多 →</span>
            </div>
            <el-row :gutter="24">
                <template v-if="hotLoading">
                    <el-col v-for="n in 4" :key="n" :xs="24" :sm="12" :md="6">
                        <div class="product-card skeleton-card">
                            <el-skeleton :rows="3" animated />
                        </div>
                    </el-col>
                </template>
                <template v-else>
                    <el-col v-for="(p, idx) in hotList" :key="p._id" :xs="24" :sm="12" :md="6">
                        <div class="product-card" @click="goDetail(p._id)">
                            <div class="product-cover">
                                <div class="badge-top" :class="`rank-${idx+1}`">TOP {{ idx + 1 }}</div>
                                <el-image :src="p.cover" fit="cover" lazy>
                                    <template #error>
                                        <div class="image-error">🚀</div>
                                    </template>
                                </el-image>
                            </div>
                            <div class="product-body">
                                <div class="product-title">{{ p.title }}</div>
                                <div class="product-price">¥{{ p.price }}</div>
                                <div class="product-sales">已售 {{ p.sales || 0 }}</div>
                            </div>
                        </div>
                    </el-col>
                </template>
            </el-row>
        </section>

        <!-- 页脚 -->
        <footer class="footer">
            <el-row :gutter="40" class="footer-row">
                <el-col :xs="24" :sm="8">
                    <h4>关于我们</h4>
                    <p>航天模型优选平台</p>
                    <p>致力于传播航天科技文化</p>
                    <p>精选国内外优质航天模型</p>
                </el-col>
                <el-col :xs="24" :sm="8">
                    <h4>服务支持</h4>
                    <p>正品保证 · 全场包邮</p>
                    <p>7 天无理由退换</p>
                    <p>专业客服 24 小时在线</p>
                </el-col>
                <el-col :xs="24" :sm="8">
                    <h4>联系方式</h4>
                    <p>客服热线：400-888-8888</p>
                    <p>邮箱：support@space-models.com</p>
                    <p>地址：北京市海淀区航天路 1 号</p>
                </el-col>
            </el-row>
            <div class="footer-copy">© 2026 航天模型优选平台 · 探索宇宙 · 科技先行</div>
        </footer>

        <!-- 知识专栏 · 阅读详情 Dialog -->
        <el-dialog
            v-model="knowledgeDialog.visible"
            :show-close="true"
            width="760px"
            append-to-body
            destroy-on-close
            class="knowledge-dialog"
            align-center
        >
            <template v-if="knowledgeDialog.item">
                <div class="kd-head">
                    <div class="kd-emoji">{{ knowledgeDialog.item.emoji }}</div>
                    <div class="kd-titles">
                        <div class="kd-eyebrow">SPACE KNOWLEDGE</div>
                        <h3 class="kd-title">{{ knowledgeDialog.item.title }}</h3>
                    </div>
                </div>
                <div class="kd-body">
                    <p v-for="(para, i) in knowledgeDialog.item.content" :key="i" class="kd-para">{{ para }}</p>
                </div>
                <div class="kd-foot">
                    <span class="kd-meta">— 航天模型优选平台 · 知识专栏</span>
                    <el-button class="kd-close-btn" type="primary" @click="knowledgeDialog.visible = false">我已读完</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from '@/util/axios.config'

const route = useRoute()
const router = useRouter()

const categories = [
    { key: 'rocket', emoji: '🚀', name: '运载火箭', en: 'Launch Vehicle', desc: '长征 · 阿波罗 · 土星', color: '#ff6b35' },
    { key: 'satellite', emoji: '🛰️', name: '卫星', en: 'Satellite', desc: '北斗 · 风云 · 高分', color: '#4ecdc4' },
    { key: 'space_station', emoji: '🛸', name: '空间站', en: 'Space Station', desc: '天宫 · 国际空间站', color: '#ffd166' },
    { key: 'spaceship', emoji: '🧑‍🚀', name: '载人飞船', en: 'Spacecraft', desc: '神舟 · 猎户座 · 龙飞船', color: '#a78bfa' },
    { key: 'probe', emoji: '🔭', name: '探测器', en: 'Probe', desc: '嫦娥 · 天问 · 玉兔', color: '#f472b6' }
]

const knowledgeList = [
    {
        emoji: '🌍',
        title: '为什么从太空看地球是蓝色？',
        summary: '地球表面约 71% 被海洋覆盖，水吸收了长波长的红光与黄光，反射出蓝光——这就是"蓝色星球"的来源。大气层分子的瑞利散射同样偏好蓝光，共同塑造了我们熟悉的蔚蓝家园。',
        content: [
            '「蓝色弹珠」——1972 年阿波罗 17 号宇航员在 45 000 公里高度拍下的那张经典照片，第一次让人类从全景视角看到了自己的家园。从此，"蓝色星球"成了地球最浪漫的代称。',
            '从物理上讲，蓝色主要由两个机制共同塑造：一是覆盖地表约 71% 的海洋，水分子会优先吸收红光、橙光与黄光，只剩下穿透力更强的蓝光被反射回来；二是大气中的氮气与氧气分子，对波长更短的蓝光发生强烈的"瑞利散射"——同样的机理也解释了白天的天空为何是蓝色。',
            '对比太阳系其他行星会更直观：金星被浓硫酸云笼罩呈黄白色，火星表面富含氧化铁呈红橙色，木星大气层中氨冰晶带来斑斓条纹。而承载生命与海洋的，只有地球这一颗蓝色明珠。',
            '每一款航天模型收藏，都是对这份"仰望"的延续——提醒我们从 380 000 公里外的月球回望，故乡只是一颗安静漂浮的淡蓝小点。'
        ]
    },
    {
        emoji: '🚀',
        title: '火箭如何冲出大气层？',
        summary: '基于牛顿第三定律，燃料燃烧高速向下喷出气体，产生反作用力推动火箭上升。长征系列已成功执行 500+ 次发射任务，稳定支撑着我国载人航天与深空探测事业。',
        content: [
            '火箭升空的核心原理来自 17 世纪牛顿提出的第三运动定律：作用力与反作用力等大反向。发动机将燃料燃烧产物以超过 4 公里/秒的速度向下喷射，火箭便获得相反方向的巨大推力。',
            '但仅靠一级结构还不够。要摆脱地球引力，近地轨道需要 7.9 km/s 的第一宇宙速度，探月任务要 10.9 km/s，而飞往火星需突破 11.2 km/s 的第二宇宙速度。为此工程师发明了"多级火箭"——当一级燃料耗尽后立刻抛弃，让剩下的部分从更高空、更轻的起点再次加速。',
            '中国长征家族从 1970 年长征一号首飞以来，已发展出十余个型号。其中长征五号 CZ-5 近地运载能力 25 吨，是中国现役最强的运载火箭，支撑了天问一号火星任务与天宫空间站核心舱的发射。',
            '液体推进剂（如液氧 / 煤油）推力可调、性能高；固体推进剂则结构简单、可长期储存，常用于军用与助推器。两者的组合，构成了现代航天的动力基础。'
        ]
    },
    {
        emoji: '🌙',
        title: '嫦娥工程：中国探月里程碑',
        summary: '从嫦娥一号绕月、嫦娥三号玉兔号月面巡视，到嫦娥五号月壤采样返回，中国航天完成了"绕、落、回"三步走战略，正稳步迈向月球科研站的新篇章。',
        content: [
            '中国探月工程自 2004 年立项以来，确立了"绕、落、回"三步走战略——这是一条由易到难、循序渐进的深空之路。',
            '第一步"绕"：2007 年嫦娥一号环月飞行，成功获取首幅全月影像图；2010 年嫦娥二号以更高分辨率完成月面测绘，并延伸飞向日地拉格朗日 L2 点。',
            '第二步"落"：2013 年嫦娥三号携带玉兔号月球车软着陆于虹湾，开启月面巡视；2019 年嫦娥四号实现人类首次月球背面软着陆，玉兔二号至今仍在冯·卡门撞击坑中工作，创下月球车长寿纪录。',
            '第三步"回"：2020 年嫦娥五号完成中国首次地外天体采样返回，带回 1 731 克月壤样本；2024 年嫦娥六号更进一步，从月球背面南极艾特肯盆地带回全球首份月背月壤。',
            '下一步，中国探月工程正迈向嫦娥七号、八号，以及由中国牵头建设的"国际月球科研站"（ILRS），预计在 2035 年前后形成综合性科考设施——月球不再只是"到达"的目标，而是长期"经营"的土地。'
        ]
    },
    {
        emoji: '🛰️',
        title: '北斗导航：自主可控的天基坐标',
        summary: '北斗三号全球卫星导航系统由 30 颗卫星组网，定位精度达 10 米以内，授时精度 10 纳秒。它不仅服务中国，更在全球 120+ 国家和地区提供高精度位置服务。',
        content: [
            '1994 年北斗工程立项，2000 年首颗北斗一号升空，2020 年 6 月最后一颗北斗三号组网卫星发射——从无到有，中国用 26 年建成了完全自主可控的全球卫星导航系统。',
            '北斗三号由 30 颗卫星组成混合星座：3 颗地球静止轨道（GEO）卫星提供区域增强，3 颗倾斜地球同步轨道（IGSO）卫星覆盖亚太，24 颗中圆地球轨道（MEO）卫星提供全球定位。',
            '与 GPS 相比，北斗独有"短报文通信"能力——不仅告诉你"在哪里"，还能让你"告诉别人你在哪里"。这项功能在远洋渔业、野外救援、灾害应急等场景中不可替代，2008 年汶川抗震救灾和多次海上救援都验证了它的价值。',
            '如今北斗已服务全球 120+ 国家和地区，高精度服务用户过亿。从共享单车的定位精度、高铁的厘米级轨道控制，到农业机械的无人驾驶作业，北斗正悄然织就一张覆盖海陆空天的"时空坐标网"。'
        ]
    },
    {
        emoji: '✨',
        title: '天宫空间站：我们自己的"天家"',
        summary: '由核心舱"天和"、实验舱"问天""梦天"组成的三舱 T 字构型，长期驻留 3 名航天员，开展空间生命科学、流体物理等多领域实验，成为世界第二个在轨长期空间站。',
        content: [
            '2021 年 4 月 29 日，天和核心舱由长征五号 B 运载火箭送入约 400 公里高度的近地轨道，中国空间站建造阶段正式拉开序幕。',
            '2022 年 7 月、10 月，实验舱"问天"与"梦天"先后成功对接，最终形成 T 字形三舱构型。整个空间站长约 55 米、总质量 100 吨左右，虽然规模小于国际空间站，但集成度与效率更高。',
            '空间站常态化驻留 3 名航天员，每半年一次乘组轮换。神舟十二号以来，共已送出近 20 名航天员进入太空，实现了中国载人航天的"从访问到驻留"跨越。',
            '科研层面，天宫部署了 14 个科学实验柜与多个舱外暴露平台，开展空间生命科学、材料学、流体物理、基础物理等研究。其中"无容器材料实验柜"利用微重力实现超高纯度材料制备，是地面不可复现的。',
            '2030 年前后，天宫还将迎来巡天光学舱——一个口径 2 米、视场是哈勃 300 倍的太空望远镜，与空间站共轨飞行，随时可由航天员进行维修与升级。'
        ]
    },
    {
        emoji: '🔭',
        title: 'FAST：500 米"中国天眼"',
        summary: '全球最大单口径射电望远镜位于贵州平塘，口径达 500 米，已发现 900+ 颗脉冲星，在宇宙深处捕捉来自百亿光年之外的无线电信号，为中国天文学打开深空之窗。',
        content: [
            '在贵州平塘县克度镇大窝凼，一口巨大的"锅"静静地仰望星空——这就是 FAST（500-meter Aperture Spherical radio Telescope），世界最大单口径射电望远镜，于 2016 年 9 月落成启用。',
            '天眼的台址是一个罕见的喀斯特漏斗洼地，直径、深度几乎恰好契合望远镜需求，省去了大规模平整土方的成本。反射面由 4450 块边长 11 米的三角形铝合金面板拼成，可通过 2225 根钢索实时调整形状——这意味着它不是固定球面，而是能够"指向"天空任意方向的"主动反射面"。',
            '灵敏度方面，FAST 比美国阿雷西博（305 米）高 2.25 倍，是"最远能看多远"的记录保持者。自投用以来，FAST 已发现 900+ 颗新脉冲星，捕捉到来自数十亿光年外的快速射电暴（FRB），并参与了多项国际深空探测合作项目。',
            '2021 年起，FAST 对全球科学家开放申请机时；2024 年前后，它的观测数据陆续发表于 Nature、Science 等顶级期刊。从山谷到星海，它让中国第一次在射电天文学的全球竞赛中坐到了发令台的位置。'
        ]
    }
]

const hotList = ref([])
const newList = ref([])
const featuredList = ref([])
const hotLoading = ref(true)
const newLoading = ref(true)
const featuredLoading = ref(true)

// 每日推荐：从精选池按日期确定性选取 1 个（每天稳定，次日自动轮换）
const dailyPick = computed(() => {
    const pool = featuredList.value.length ? featuredList.value : hotList.value
    if (!pool.length) return null
    const d = new Date()
    const dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000)
    return pool[dayOfYear % pool.length]
})

// 知识专栏阅读弹窗
const knowledgeDialog = ref({ visible: false, item: null })
const openKnowledge = (item) => { knowledgeDialog.value = { visible: true, item } }

const hotSectionRef = ref(null)

// axios 实例的响应拦截器已 `return response.data`，这里 res 直接是后端 body { ActionType, data }
const fetchHot = async () => {
    try {
        const res = await axios.get('/webapi/product/list', { params: { sortBy: 'sales', pageSize: 4 } })
        if (res?.ActionType === 'OK') {
            hotList.value = res.data?.list || []
        }
    } catch (e) {
        console.error('获取热销榜失败', e)
    } finally {
        hotLoading.value = false
    }
}

const fetchNew = async () => {
    try {
        const res = await axios.get('/webapi/product/list', { params: { pageSize: 4 } })
        if (res?.ActionType === 'OK') {
            newList.value = res.data?.list || []
        }
    } catch (e) {
        console.error('获取新品失败', e)
    } finally {
        newLoading.value = false
    }
}

const fetchFeatured = async () => {
    try {
        const res = await axios.get('/webapi/product/list', { params: { pageSize: 8 } })
        if (res?.ActionType === 'OK') {
            featuredList.value = res.data?.list || []
        }
    } catch (e) {
        console.error('获取精选推荐失败', e)
    } finally {
        featuredLoading.value = false
    }
}

const goShop = () => router.push('/product-list')
const goCategory = (key) => router.push({ path: '/product-list', query: { category: key } })
const goMore = (kind) => {
    if (kind === 'sales') router.push({ path: '/product-list', query: { sortBy: 'sales' } })
    else router.push('/product-list')
}
const goDetail = (id) => router.push(`/product/${id}`)
const onReadMore = () => ElMessage.info('敬请期待')

onMounted(() => {
    // 处理支付宝回调参数
    const payment = route.query.payment
    const orderNumber = route.query.orderNumber

    if (payment === 'success' && orderNumber) {
        ElMessage.success({
            message: `订单 ${orderNumber} 支付成功！`,
            duration: 5000,
            showClose: true
        })
        window.history.replaceState({}, '', '/#/')
    } else if (payment === 'fail') {
        const errorMsg = route.query.error || '支付失败'
        ElMessage.error({
            message: errorMsg,
            duration: 5000,
            showClose: true
        })
        window.history.replaceState({}, '', '/#/')
    }

    fetchHot()
    fetchNew()
    fetchFeatured()
})
</script>

<style scoped lang="scss">
.home-page {
    position: relative;
    background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed;
    color: #fff;
    min-height: 100vh;
}

/* 通用 section */
.section {
    max-width: 1400px;
    margin: 0 auto;
    padding: 90px 24px;
    position: relative;
    z-index: 1;
}
.section.section-top {
    padding-top: 60px;
}

/* ============ 品牌顶部横幅 ============ */
.brand-banner {
    position: relative;
    min-height: 560px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background:
        radial-gradient(ellipse 80% 60% at 50% 40%, rgba(78, 205, 196, 0.18) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 85% 30%, rgba(255, 107, 53, 0.15) 0%, transparent 55%),
        radial-gradient(ellipse 60% 50% at 15% 70%, rgba(167, 139, 250, 0.15) 0%, transparent 55%),
        linear-gradient(180deg, #050b1e 0%, #0b1530 100%);
    border-bottom: 1px solid rgba(78, 205, 196, 0.1);
}
.banner-stars {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
        radial-gradient(2px 2px at 10% 20%, rgba(255,255,255,0.9) 50%, transparent 52%),
        radial-gradient(1.5px 1.5px at 22% 72%, rgba(255,255,255,0.7) 50%, transparent 52%),
        radial-gradient(1px 1px at 38% 18%, rgba(255,255,255,0.5) 50%, transparent 52%),
        radial-gradient(2px 2px at 51% 58%, rgba(255,255,255,0.85) 50%, transparent 52%),
        radial-gradient(1px 1px at 68% 30%, rgba(255,255,255,0.5) 50%, transparent 52%),
        radial-gradient(1.5px 1.5px at 77% 80%, rgba(255,255,255,0.8) 50%, transparent 52%),
        radial-gradient(1px 1px at 88% 46%, rgba(255,255,255,0.6) 50%, transparent 52%),
        radial-gradient(1.5px 1.5px at 93% 18%, rgba(255,255,255,0.8) 50%, transparent 52%),
        radial-gradient(1px 1px at 6% 88%, rgba(255,255,255,0.6) 50%, transparent 52%);
    opacity: .85;
    animation: twinkle 4s ease-in-out infinite alternate;
}
@keyframes twinkle {
    0% { opacity: .6; }
    100% { opacity: 1; }
}
.banner-inner {
    position: relative;
    max-width: 1100px;
    padding: 80px 24px;
    text-align: center;
    z-index: 1;
}
.banner-eyebrow {
    color: #4ecdc4;
    font-size: 13px;
    letter-spacing: 8px;
    font-weight: 600;
    margin: 0 0 24px;
    text-transform: uppercase;
}
.banner-title {
    margin: 0 0 24px;
    font-size: 72px;
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: 4px;
}
.title-gradient {
    background: linear-gradient(135deg, #ffffff 0%, #4ecdc4 55%, #ffd166 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 40px rgba(78,205,196,0.35);
}
.banner-tagline {
    color: #cbd5e1;
    font-size: 19px;
    letter-spacing: 2px;
    margin: 0 0 56px;
}
.banner-stats {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 48px;
}
.stat-item {
    text-align: center;
}
.stat-icon {
    font-size: 28px;
    margin-bottom: 10px;
    filter: drop-shadow(0 4px 10px rgba(78,205,196,0.25));
}
.stat-num {
    font-size: 46px;
    font-weight: 800;
    color: #fff;
    line-height: 1;
    letter-spacing: 1px;
}
.stat-num sup {
    font-size: 22px;
    color: #ffd166;
    margin-left: 2px;
    vertical-align: super;
}
.stat-label {
    margin-top: 10px;
    color: #94a3b8;
    font-size: 13px;
    letter-spacing: 3px;
}
.stat-divider {
    width: 1px;
    height: 48px;
    background: linear-gradient(180deg, transparent, rgba(255,255,255,0.25), transparent);
}
@media (max-width: 768px) {
    .banner-title { font-size: 42px; letter-spacing: 2px; }
    .banner-tagline { font-size: 15px; margin-bottom: 32px; }
    .banner-stats { gap: 16px; flex-wrap: wrap; }
    .stat-num { font-size: 32px; }
    .stat-divider { display: none; }
}

/* ============ 按类别探索 改版 ============ */
.category-card-v2 {
    position: relative;
    display: flex;
    align-items: center;
    gap: 24px;
    background:
        linear-gradient(135deg, rgba(17,40,88,0.85) 0%, rgba(11,21,48,0.7) 100%);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    padding: 32px 28px;
    cursor: pointer;
    overflow: hidden;
    transition: all .35s cubic-bezier(.2,.8,.2,1);
    margin-bottom: 24px;
    min-height: 140px;
    backdrop-filter: blur(12px);
}
.category-card-v2.hero {
    padding: 44px 44px;
    min-height: 180px;
    background:
        linear-gradient(135deg, color-mix(in srgb, var(--accent) 28%, #0b1530) 0%, rgba(11,21,48,0.85) 100%);
    border-color: color-mix(in srgb, var(--accent) 40%, transparent);
}
.category-card-v2.hero .cc-emoji { font-size: 96px; }
.category-card-v2.hero .cc-name { font-size: 30px; }
.category-card-v2.hero .cc-desc { font-size: 16px; }
.cc-glow {
    position: absolute;
    width: 280px;
    height: 280px;
    right: -60px;
    top: 50%;
    transform: translateY(-50%);
    background: radial-gradient(circle, var(--accent) 0%, transparent 65%);
    opacity: .18;
    pointer-events: none;
    transition: opacity .35s ease;
}
.category-card-v2:hover {
    transform: translateY(-6px);
    border-color: var(--accent);
    box-shadow: 0 20px 50px color-mix(in srgb, var(--accent) 45%, transparent);
}
.category-card-v2:hover .cc-glow { opacity: .32; }
.category-card-v2:hover .cc-arrow { transform: translateX(8px); color: var(--accent); }
.cc-emoji {
    font-size: 72px;
    line-height: 1;
    flex: 0 0 auto;
    filter: drop-shadow(0 4px 12px rgba(0,0,0,0.4));
    z-index: 1;
}
.cc-text {
    flex: 1;
    min-width: 0;
    z-index: 1;
}
.cc-en {
    color: var(--accent);
    font-size: 12px;
    letter-spacing: 4px;
    font-weight: 700;
    text-transform: uppercase;
    margin-bottom: 6px;
    opacity: .85;
}
.cc-name {
    color: #fff;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 2px;
    margin-bottom: 6px;
}
.cc-desc {
    color: #94a3b8;
    font-size: 14px;
    letter-spacing: 1px;
}
.cc-arrow {
    flex: 0 0 auto;
    font-size: 32px;
    color: #64748b;
    transition: all .3s ease;
    z-index: 1;
}
@media (max-width: 768px) {
    .category-card-v2, .category-card-v2.hero {
        padding: 24px 20px;
        min-height: 120px;
        gap: 16px;
    }
    .cc-emoji, .category-card-v2.hero .cc-emoji { font-size: 56px; }
    .cc-name, .category-card-v2.hero .cc-name { font-size: 20px; }
    .cc-desc, .category-card-v2.hero .cc-desc { font-size: 13px; }
    .cc-arrow { font-size: 24px; }
}
.section-head {
    margin-bottom: 44px;
    text-align: center;
}
.section-head.row-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-align: left;
}
.section-title {
    font-size: 32px;
    font-weight: 700;
    color: #fff;
    margin: 0;
    letter-spacing: 2px;
    display: inline-flex;
    align-items: center;
    gap: 12px;
}
.section-subtitle {
    font-size: 14px;
    color: #cbd5e1;
    letter-spacing: 4px;
    margin: 10px 0 0;
    text-transform: uppercase;
}
.section-more {
    font-size: 15px;
    color: #4ecdc4;
    cursor: pointer;
    transition: color .2s;
    &:hover { color: #ffd166; }
}
.icon-flame { filter: drop-shadow(0 0 8px rgba(255,107,53,0.7)); }

/* 分类卡 */
.category-row { justify-content: center; }
.category-card {
    background: rgba(17,40,88,0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px;
    padding: 34px 18px;
    text-align: center;
    cursor: pointer;
    transition: all .3s ease;
    margin-bottom: 20px;
    &:hover {
        transform: translateY(-4px);
        border-color: var(--accent, #4ecdc4);
        box-shadow: 0 12px 36px color-mix(in srgb, var(--accent, #4ecdc4) 40%, transparent);
    }
}
.category-emoji {
    font-size: 60px;
    line-height: 1;
    margin-bottom: 16px;
}
.category-name {
    font-size: 18px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 6px;
}
.category-en {
    font-size: 12px;
    color: #cbd5e1;
    letter-spacing: 2px;
    text-transform: uppercase;
}

/* 商品卡（通用） */
.product-card {
    background: rgba(17,40,88,0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 16px;
    overflow: hidden;
    cursor: pointer;
    transition: all .3s ease;
    margin-bottom: 24px;
    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 16px 40px rgba(0,0,0,0.5);
        border-color: rgba(78,205,196,0.3);
    }
}
.product-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1;
    background: #0b1530;
    overflow: hidden;
}
.product-cover :deep(.el-image) {
    width: 100%;
    height: 100%;
}
.image-error {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    background: #0b1530;
    color: #cbd5e1;
}
.badge-top {
    position: absolute;
    top: 10px;
    left: 10px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 1px;
    color: #1a1a1a;
    z-index: 2;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
}
.rank-1 { background: linear-gradient(135deg, #ffd700 0%, #ffb800 100%); }
.rank-2 { background: linear-gradient(135deg, #e5e5e5 0%, #bfbfbf 100%); }
.rank-3 { background: linear-gradient(135deg, #e19060 0%, #b87333 100%); color: #fff; }
.rank-4 { background: linear-gradient(135deg, #64748b 0%, #475569 100%); color: #fff; }
.badge-new {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    color: #fff;
    background: linear-gradient(135deg, #112858 0%, #1e3a8a 100%);
    border: 1px solid rgba(78,205,196,0.5);
    z-index: 2;
}
.product-body {
    padding: 16px;
}
.product-title {
    font-size: 15px;
    color: #fff;
    line-height: 1.4;
    margin-bottom: 10px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 42px;
}
.product-title.single-line {
    display: block;
    white-space: nowrap;
    text-overflow: ellipsis;
    min-height: 0;
    margin-bottom: 8px;
}
.product-price {
    font-size: 22px;
    font-weight: 700;
    color: #ff6b35;
    margin-bottom: 4px;
}
.product-sales {
    font-size: 12px;
    color: #cbd5e1;
}
.product-price-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
}
.product-price-row .product-price {
    font-size: 18px;
    margin: 0;
}
.product-card.compact .product-cover { aspect-ratio: 1 / 1; }
.product-card.compact .product-body { padding: 12px; }
.product-card.compact .product-title { font-size: 13px; min-height: 0; }
.skeleton-card {
    padding: 20px;
    cursor: default;
    &:hover { transform: none; box-shadow: none; }
}

/* 知识专栏 */
.knowledge-card {
    position: relative;
    background: rgba(17,40,88,0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 16px;
    padding: 32px 28px;
    margin-bottom: 24px;
    overflow: hidden;
    min-height: 280px;
    display: flex;
    flex-direction: column;
    transition: all .3s ease;
    &:hover {
        transform: translateY(-4px);
        box-shadow: 0 16px 40px rgba(78,205,196,0.15);
    }
    &::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image:
            radial-gradient(1px 1px at 20% 18%, rgba(255,255,255,0.8) 50%, transparent 51%),
            radial-gradient(1px 1px at 78% 32%, rgba(255,255,255,0.7) 50%, transparent 51%),
            radial-gradient(1.5px 1.5px at 42% 70%, rgba(255,255,255,0.9) 50%, transparent 51%),
            radial-gradient(1px 1px at 88% 82%, rgba(255,255,255,0.6) 50%, transparent 51%),
            radial-gradient(1px 1px at 12% 88%, rgba(255,255,255,0.7) 50%, transparent 51%),
            radial-gradient(1px 1px at 65% 10%, rgba(255,255,255,0.5) 50%, transparent 51%);
        pointer-events: none;
        opacity: .8;
    }
}
.knowledge-emoji {
    font-size: 48px;
    line-height: 1;
    margin-bottom: 18px;
    position: relative;
    z-index: 1;
}
.knowledge-title {
    font-size: 19px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 14px;
    position: relative;
    z-index: 1;
}
.knowledge-summary {
    font-size: 14px;
    color: #cbd5e1;
    line-height: 1.75;
    flex: 1;
    position: relative;
    z-index: 1;
}
.knowledge-btn {
    margin-top: 20px;
    align-self: flex-start;
    background: transparent;
    border: 1px solid rgba(78,205,196,0.6);
    color: #4ecdc4;
    position: relative;
    z-index: 1;
    &:hover {
        background: rgba(78,205,196,0.15);
        border-color: #4ecdc4;
        color: #4ecdc4;
    }
}

/* 查看全部按钮 */
.view-all-wrap {
    text-align: center;
    margin-top: 40px;
}
.view-all-btn {
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%);
    border: none;
    color: #fff;
    padding: 16px 50px;
    font-size: 17px;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(255,107,53,0.4);
    &:hover { transform: translateY(-2px); }
}

/* 每日推荐 */
.daily-card {
    display: flex;
    gap: 40px;
    background: linear-gradient(135deg, rgba(17,40,88,0.75) 0%, rgba(11,21,48,0.85) 100%);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255,209,102,0.25);
    border-radius: 20px;
    padding: 32px;
    cursor: pointer;
    transition: all .3s ease;
    position: relative;
    overflow: hidden;
    &:hover {
        transform: translateY(-4px);
        border-color: rgba(255,209,102,0.6);
        box-shadow: 0 20px 50px rgba(255,107,53,0.2);
    }
}
.daily-cover {
    position: relative;
    flex: 0 0 42%;
    aspect-ratio: 1 / 1;
    max-width: 480px;
    background: #0b1530;
    border-radius: 14px;
    overflow: hidden;
}
.daily-cover :deep(.el-image) {
    width: 100%;
    height: 100%;
}
.daily-ribbon {
    position: absolute;
    top: 18px;
    left: -40px;
    transform: rotate(-40deg);
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%);
    color: #1a1a1a;
    font-weight: 800;
    letter-spacing: 2px;
    font-size: 12px;
    padding: 6px 50px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.4);
    z-index: 2;
}
.daily-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 12px 8px;
}
.daily-tag {
    color: #ffd166;
    font-size: 13px;
    letter-spacing: 3px;
    font-weight: 600;
    margin-bottom: 14px;
}
.daily-title {
    font-size: 30px;
    font-weight: 800;
    color: #fff;
    margin: 0 0 16px;
    line-height: 1.3;
}
.daily-desc {
    font-size: 15px;
    color: #cbd5e1;
    line-height: 1.75;
    margin: 0 0 24px;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.daily-meta {
    display: flex;
    align-items: baseline;
    gap: 18px;
    margin-bottom: 26px;
}
.daily-price {
    font-size: 38px;
    font-weight: 800;
    color: #ff6b35;
    letter-spacing: 1px;
}
.daily-sub {
    font-size: 13px;
    color: #94a3b8;
}
.daily-btn {
    align-self: flex-start;
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%);
    border: none;
    color: #fff;
    font-weight: 600;
    padding: 14px 38px;
    font-size: 16px;
    box-shadow: 0 8px 24px rgba(255,107,53,0.35);
    &:hover { transform: translateY(-2px); }
}
.daily-skeleton {
    padding: 40px;
    background: rgba(17,40,88,0.6);
    border-radius: 20px;
}
@media (max-width: 768px) {
    .daily-card { flex-direction: column; gap: 20px; padding: 20px; }
    .daily-cover { flex: none; max-width: 100%; }
    .daily-title { font-size: 22px; }
    .daily-price { font-size: 28px; }
}

/* 页脚 */
.footer {
    max-width: 1400px;
    margin: 0 auto;
    padding: 60px 24px 30px;
    border-top: 1px solid rgba(255,255,255,0.08);
}
.footer-row h4 {
    font-size: 16px;
    color: #fff;
    margin: 0 0 16px;
    font-weight: 600;
}
.footer-row p {
    font-size: 14px;
    color: #cbd5e1;
    margin: 0 0 8px;
    line-height: 1.8;
}
.footer-copy {
    margin-top: 40px;
    text-align: center;
    font-size: 13px;
    color: #94a3b8;
    letter-spacing: 2px;
    padding-top: 24px;
    border-top: 1px solid rgba(255,255,255,0.06);
}

/* 响应式 */
@media (max-width: 768px) {
    .section { padding: 60px 16px; }
    .section-title { font-size: 24px; }
    .section-head.row-head { flex-direction: column; gap: 12px; align-items: flex-start; }
}
</style>

<!-- 知识专栏 Dialog 使用 append-to-body，需要非 scoped 全局样式 -->
<style lang="scss">
.knowledge-dialog {
    background: linear-gradient(160deg, #112858 0%, #0b1530 100%) !important;
    border: 1px solid rgba(78, 205, 196, 0.25);
    border-radius: 18px !important;
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
    overflow: hidden;
    padding: 0 !important;

    .el-dialog__header {
        display: none;
    }
    .el-dialog__body {
        padding: 36px 44px 28px !important;
        color: #e2e8f0;
    }
    .el-dialog__close {
        color: #cbd5e1 !important;
        font-size: 20px;
        top: 18px;
        right: 18px;
        position: absolute;
        z-index: 2;
        &:hover { color: #4ecdc4 !important; }
    }

    .kd-head {
        display: flex;
        align-items: center;
        gap: 20px;
        padding-bottom: 20px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .kd-emoji {
        font-size: 56px;
        line-height: 1;
        filter: drop-shadow(0 4px 12px rgba(78, 205, 196, 0.35));
    }
    .kd-titles {
        flex: 1;
        min-width: 0;
    }
    .kd-eyebrow {
        font-size: 11px;
        letter-spacing: 5px;
        color: #4ecdc4;
        font-weight: 600;
        margin-bottom: 8px;
    }
    .kd-title {
        color: #fff;
        font-size: 24px;
        font-weight: 700;
        line-height: 1.3;
        margin: 0;
        letter-spacing: 1px;
    }
    .kd-body {
        padding: 24px 0 12px;
        max-height: 52vh;
        overflow-y: auto;
        &::-webkit-scrollbar { width: 6px; }
        &::-webkit-scrollbar-thumb {
            background: rgba(78, 205, 196, 0.35);
            border-radius: 3px;
        }
    }
    .kd-para {
        font-size: 15px;
        line-height: 2;
        color: #cbd5e1;
        margin: 0 0 18px;
        text-indent: 2em;
        &:last-child { margin-bottom: 0; }
    }
    .kd-foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 18px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .kd-meta {
        font-size: 12px;
        color: #64748b;
        letter-spacing: 2px;
    }
    .kd-close-btn {
        background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%) !important;
        border: none !important;
        color: #0b1530 !important;
        font-weight: 700;
        padding: 10px 26px;
        letter-spacing: 1px;
        box-shadow: 0 8px 20px rgba(78, 205, 196, 0.3);
        &:hover { transform: translateY(-1px); }
    }

    @media (max-width: 768px) {
        width: 90% !important;
        .el-dialog__body { padding: 24px 20px 18px !important; }
        .kd-emoji { font-size: 44px; }
        .kd-title { font-size: 20px; }
        .kd-para { font-size: 14px; line-height: 1.85; }
        .kd-foot { flex-direction: column; gap: 12px; align-items: stretch; }
    }
}
.el-overlay:has(.knowledge-dialog) {
    background: rgba(5, 10, 25, 0.75);
    backdrop-filter: blur(6px);
}
</style>
