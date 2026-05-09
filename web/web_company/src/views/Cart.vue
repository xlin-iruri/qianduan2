<!-- 购物车页面 -->
<template>
    <div class="cart-page">
        <div class="page-head">
            <div class="page-eyebrow">YOUR COSMIC CART</div>
            <h2 class="page-title"><span class="title-gradient">🚀 我的购物车</span></h2>
            <p class="page-subtitle">精选航天藏品 · 即将整装待发</p>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading">
            <el-skeleton :rows="5" animated />
        </div>

        <!-- 空购物车 -->
        <div v-else-if="cartData.items.length === 0" class="empty-cart">
            <div class="empty-inner">
                <div class="empty-icon">🛰️</div>
                <h3 class="empty-title">购物车还是一片星空</h3>
                <p class="empty-desc">去航模市场挑几件心仪的航天模型吧</p>
                <el-button type="primary" size="large" class="empty-btn" @click="router.push('/models')">
                    前往航模市场 →
                </el-button>
            </div>
        </div>

        <!-- 购物车内容 -->
        <div v-else>
            <!-- 批量操作 -->
            <div class="batch-actions">
                <el-checkbox v-model="isAllSelected" @change="selectAll">全选</el-checkbox>
                <span>共 {{ totalItems }} 件商品</span>
                <el-button type="danger" text @click="batchDelete" :disabled="selectedProductIds.length === 0">
                    批量删除
                </el-button>
            </div>

            <!-- 商品列表表头 -->
            <div class="cart-header">
                <div class="header-checkbox">选择</div>
                <div class="header-image">图片</div>
                <div class="header-name">商品名称</div>
                <div class="header-price">单价</div>
                <div class="header-quantity">数量</div>
                <div class="header-subtotal">小计</div>
                <div class="header-action">操作</div>
            </div>

            <!-- 商品列表 -->
            <div class="cart-items">
                <div v-for="item in cartData.items" :key="item.productId" class="cart-item">
                    <!-- 选择框 -->
                    <el-checkbox v-model="item.isSelected" @change="selectItem(item)"></el-checkbox>

                    <!-- 商品图片 -->
                    <el-image :src="`http://localhost:3005${item.product?.cover || ''}`" fit="cover"
                        @click="router.push(`/product/${item.product?._id || item.productId}`)"
                        :fallback="'https://via.placeholder.com/120x120?text=无图片'"></el-image>

                    <!-- 商品信息 -->
                    <div class="product-info">
                        <h3 @click="router.push(`/product/${item.product?._id || item.productId}`)">
                            {{ item.product?.title || item.productName || '未知商品' }}
                        </h3>
                    </div>

                    <!-- 价格 -->
                    <div class="price">¥{{ item.product?.price || item.price || 0 }}</div>

                    <!-- 数量控制 -->
                    <div class="quantity">
                        <el-button size="small" @click="updateQuantity(item, item.quantity - 1)"
                            :disabled="item.quantity <= 1">-</el-button>
                        <span>{{ item.quantity }}</span>
                        <el-button size="small" @click="updateQuantity(item, item.quantity + 1)"
                            :disabled="item.quantity >= (item.product?.stock || 999)">+</el-button>
                    </div>

                    <!-- 小计 -->
                    <div class="subtotal">¥{{ (item.product?.price || item.price || 0) * item.quantity }}</div>

                    <!-- 删除按钮 -->
                    <el-button type="danger" text @click="deleteItem(item.productId)" size="small">
                        删除
                    </el-button>
                </div>
            </div>

            <!-- 底部结算 -->
            <div class="cart-footer">
                <el-button @click="router.push('/models')">继续购物</el-button>
                <div class="total">
                    <span>总计：</span>
                    <span class="total-price">¥{{ totalPrice }}</span>
                    <el-button type="primary" @click="checkout">结算({{ totalItems }})</el-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from '../util/axios.config'

const router = useRouter()

// 购物车数据
const cartData = ref({
    items: []
})
const loading = ref(true)
const isAllSelected = ref(false)
const selectedProductIds = ref([])

// 计算属性：实时计算总计价格
const totalPrice = computed(() => {
    return cartData.value.items.reduce((total, item) => {
        return total + (item.product?.price || 0) * item.quantity
    }, 0)
})

// 计算属性：实时计算总商品数量
const totalItems = computed(() => {
    return cartData.value.items.length
})

// 加载购物车数据
const loadCartData = async () => {
    loading.value = true
    try {
        const token = localStorage.getItem('token')
        
        // 只有有token时才发送请求
        if (token) {
            const res = await axios.get('/webapi/cart/get', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            if (res.ActionType === 'OK') {
                // 安全获取购物车数据，确保cart和items存在
                const cart = res.data?.cart || {};
                // 为每个商品添加选中状态，若items不存在则返回空数组
                const items = (cart.items || []).map(item => ({
                    ...item,
                    isSelected: false
                }))

                // 更新购物车数据
                cartData.value = {
                    items
                }
            } else {
                // 后端返回错误，将购物车设为空数组
                cartData.value = { items: [] };
                // 显示友好的警告提示
                ElMessage.warning(res.error || '购物车数据获取异常，已显示空购物车')
            }
        } else {
            // 没有token，显示空购物车
            cartData.value = { items: [] };
            ElMessage.warning('请先登录查看购物车')
        }
    } catch (error) {
        console.error('加载购物车失败:', error)
        // 即使发生错误，也要将cartData.items设为空数组，显示空购物车而不是一直加载
        cartData.value = { items: [] };
        // 可以选择显示更友好的错误提示
        ElMessage.warning('购物车数据获取异常，已显示空购物车')
    } finally {
        loading.value = false
    }
}

// 选择/取消选择商品
const selectItem = (item) => {
    if (item.isSelected) {
        // 添加到选中列表
        selectedProductIds.value.push(item.productId.toString())
    } else {
        // 从选中列表中移除
        selectedProductIds.value = selectedProductIds.value.filter(id => id !== item.productId.toString())
    }

    // 更新全选状态
    isAllSelected.value = selectedProductIds.value.length === cartData.value.items.length
}

// 全选/取消全选
const selectAll = () => {
    cartData.value.items.forEach(item => {
        item.isSelected = isAllSelected.value
    })

    // 更新选中商品列表
    if (isAllSelected.value) {
        selectedProductIds.value = cartData.value.items.map(item => item.productId.toString())
    } else {
        selectedProductIds.value = []
    }
}

// 更新商品数量
const updateQuantity = async (item, quantity) => {
    try {
        const token = localStorage.getItem('token')
        if (!token) {
            ElMessage.warning('请先登录')
            return
        }

        // 检查库存
        if (item.product?.stock < quantity) {
            ElMessage.warning('库存不足，无法增加数量')
            return
        }

        // 乐观更新 - 先更新本地数据
        const oldQuantity = item.quantity
        item.quantity = quantity

        const res = await axios.post('/webapi/cart/update-quantity', {
            productId: item.productId,
            quantity
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        if (res.ActionType === 'OK') {
            // API成功，更新成功
            ElMessage.success('数量已更新')
        } else {
            // API失败，回滚本地数据
            item.quantity = oldQuantity
            ElMessage.error(res.error || '更新数量失败')
        }
    } catch (error) {
        console.error('更新数量失败:', error)
        // 网络错误，回滚本地数据
        item.quantity = oldQuantity
        ElMessage.error('更新数量失败，请检查网络')
    }
}

// 删除单个商品
const deleteItem = async (productId) => {
    try {
        const token = localStorage.getItem('token')
        if (!token) {
            ElMessage.warning('请先登录')
            return
        }

        // 乐观更新 - 先从本地数据中移除
        const oldItems = [...cartData.value.items]
        cartData.value.items = cartData.value.items.filter(item => item.productId !== productId)

        const res = await axios.post('/webapi/cart/remove', {
            productId
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        if (res.ActionType === 'OK') {
            // API成功，删除成功
            ElMessage.success('商品已删除')
        } else {
            // API失败，回滚本地数据
            cartData.value.items = oldItems
            ElMessage.error(res.error || '删除失败')
        }
    } catch (error) {
        console.error('删除商品失败:', error)
        // 网络错误，回滚本地数据
        cartData.value.items = oldItems
        ElMessage.error('删除失败，请检查网络')
    }
}

// 批量删除商品
const batchDelete = async () => {
    if (selectedProductIds.value.length === 0) {
        ElMessage.warning('请先选择要删除的商品')
        return
    }

    try {
        const token = localStorage.getItem('token')
        if (!token) {
            ElMessage.warning('请先登录')
            return
        }

        // 乐观更新 - 先从本地数据中移除选中商品
        const oldItems = [...cartData.value.items]
        cartData.value.items = cartData.value.items.filter(item => !selectedProductIds.value.includes(item.productId.toString()))

        const res = await axios.post('/webapi/cart/remove-multiple', {
            productIds: selectedProductIds.value
        }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })

        if (res.ActionType === 'OK') {
            // API成功，删除成功
            // 重置全选状态
            isAllSelected.value = false
            // 清空选中列表
            selectedProductIds.value = []
            ElMessage.success('已删除选中商品')
        } else {
            // API失败，回滚本地数据
            cartData.value.items = oldItems
            ElMessage.error(res.error || '批量删除失败')
        }
    } catch (error) {
        console.error('批量删除失败:', error)
        // 网络错误，回滚本地数据
        cartData.value.items = oldItems
        ElMessage.error('批量删除失败，请检查网络')
    }
}

// 结算
const checkout = async () => {
    // 只获取选中的商品
    const selectedItems = cartData.value.items.filter(item => item.isSelected)
    
    if (selectedItems.length === 0) {
        ElMessage.warning('请先选择要结算的商品')
        return
    }

    // 检查所有选中商品的库存
    for (const item of selectedItems) {
        if (item.product?.stock <= 0) {
            ElMessage.warning(`${item.product?.title || '商品'} 缺货中，无法结算`)
            return
        }
        if (item.product?.stock < item.quantity) {
            ElMessage.warning(`${item.product?.title || '商品'} 库存不足，当前库存：${item.product?.stock}件`)
            return
        }
    }

    try {
        const token = localStorage.getItem('token')
        if (token) {
            // 清空购物车中选中的商品
            const productIdsToRemove = selectedItems.map(item => item.productId)
            const res = await axios.post('/webapi/cart/remove-multiple', {
                productIds: productIdsToRemove
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            
            // 检查删除结果，如果失败则不继续结算
            if (res.ActionType !== 'OK') {
                ElMessage.error(res.error || '清空购物车失败')
                return
            }
        }
        
        // 跳转到订单页面，只传递选中的商品
        router.push({
            path: '/order',
            query: {
                items: JSON.stringify(selectedItems)
            }
        })
    } catch (error) {
        console.error('结算失败:', error)
        ElMessage.error('结算失败，请检查网络')
    }
}

// 页面加载时加载购物车数据
onMounted(() => {
    loadCartData()
})
</script>

<style lang="scss" scoped>
/* ========== 页面容器 · 深空背景 ========== */
.cart-page {
    min-height: 100vh;
    padding: 60px 24px 40px;
    background: linear-gradient(180deg, #0b1530 0%, #0a0e27 100%) fixed;
    color: #fff;
}
.cart-page > * { max-width: 1200px; margin-left: auto; margin-right: auto; }

/* ========== 顶部标题 ========== */
.page-head {
    text-align: center;
    margin-bottom: 40px;
}
.page-eyebrow {
    color: #4ecdc4;
    font-size: 12px;
    letter-spacing: 8px;
    font-weight: 600;
    margin-bottom: 14px;
}
.page-title {
    margin: 0 0 12px;
    font-size: 42px;
    font-weight: 800;
    letter-spacing: 6px;
}
.title-gradient {
    background: linear-gradient(135deg, #ffffff 0%, #4ecdc4 55%, #ffd166 100%);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 40px rgba(78, 205, 196, 0.28);
}
.page-subtitle {
    color: #94a3b8;
    font-size: 14px;
    letter-spacing: 3px;
    margin: 0;
}

/* ========== 加载状态 ========== */
.loading { padding: 60px 0; }
:deep(.loading .el-skeleton__item) {
    background: linear-gradient(90deg, rgba(17,40,88,0.3) 25%, rgba(78,205,196,0.12) 37%, rgba(17,40,88,0.3) 63%) !important;
}

/* ========== 空购物车 ========== */
.empty-cart {
    padding: 60px 0;
    display: flex;
    justify-content: center;
}
.empty-inner {
    background: rgba(17, 40, 88, 0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 20px;
    padding: 72px 80px;
    text-align: center;
    max-width: 520px;
    width: 100%;
}
.empty-icon {
    font-size: 72px;
    line-height: 1;
    margin-bottom: 20px;
    filter: drop-shadow(0 6px 20px rgba(78, 205, 196, 0.3));
}
.empty-title {
    color: #fff;
    font-size: 22px;
    margin: 0 0 10px;
    letter-spacing: 2px;
}
.empty-desc {
    color: #94a3b8;
    font-size: 14px;
    margin: 0 0 30px;
    letter-spacing: 1px;
}
.empty-btn {
    background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
    border: none !important;
    color: #0b1530 !important;
    font-weight: 700;
    letter-spacing: 3px;
    padding: 14px 36px;
    box-shadow: 0 10px 26px rgba(78, 205, 196, 0.3);
    &:hover { transform: translateY(-2px); }
}

/* ========== 批量操作条 ========== */
.batch-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 22px;
    background: rgba(17, 40, 88, 0.6);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 16px;
    margin-bottom: 20px;
    color: #cbd5e1;
    letter-spacing: 1px;
}
:deep(.batch-actions .el-checkbox__label) { color: #cbd5e1 !important; font-weight: 500; }
:deep(.batch-actions .el-checkbox__inner) {
    background: rgba(11, 21, 48, 0.7);
    border-color: rgba(78, 205, 196, 0.4);
}
:deep(.batch-actions .el-checkbox.is-checked .el-checkbox__inner) {
    background: #4ecdc4;
    border-color: #4ecdc4;
}
:deep(.batch-actions .el-button--danger) {
    color: #ff6b35 !important;
    font-weight: 600;
    letter-spacing: 2px;
    &:hover { background: rgba(255, 107, 53, 0.12); color: #ff8c5e !important; }
    &.is-disabled { color: #64748b !important; }
}

/* ========== 表头 ========== */
.cart-header {
    display: grid;
    grid-template-columns: 80px 120px 1fr 120px 160px 120px 100px;
    align-items: center;
    padding: 14px 0;
    background: rgba(11, 21, 48, 0.55);
    border: 1px solid rgba(255, 255, 255, 0.06);
    border-radius: 16px 16px 0 0;
    border-bottom: none;
    font-weight: 600;
    color: #4ecdc4;
    font-size: 13px;
    letter-spacing: 3px;
}
.cart-header > div { text-align: center; }
.cart-header .header-name { text-align: left; padding-left: 20px; }

/* ========== 商品列表 ========== */
.cart-items { display: flex; flex-direction: column; }

.cart-item {
    display: grid;
    grid-template-columns: 80px 120px 1fr 120px 160px 120px 100px;
    align-items: center;
    padding: 20px 0;
    background: rgba(17, 40, 88, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.05);
    border-top: none;
    transition: all 0.25s ease;
    &:hover {
        background: rgba(17, 40, 88, 0.7);
        border-color: rgba(78, 205, 196, 0.25);
    }
    &:last-child { border-radius: 0 0 16px 16px; }
}

:deep(.cart-item .el-checkbox) { justify-self: center; }
:deep(.cart-item .el-checkbox__inner) {
    background: rgba(11, 21, 48, 0.7);
    border-color: rgba(78, 205, 196, 0.4);
}
:deep(.cart-item .el-checkbox.is-checked .el-checkbox__inner) {
    background: #4ecdc4;
    border-color: #4ecdc4;
}

:deep(.cart-item .el-image) {
    justify-self: center;
    width: 100px;
    height: 100px;
    border-radius: 10px;
    cursor: pointer;
    background: #0a0e27;
    border: 1px solid rgba(255, 255, 255, 0.05);
    transition: transform .3s;
    &:hover { transform: scale(1.05); }
}

.cart-item .product-info { padding: 0 20px; min-width: 0; }
.cart-item .product-info h3 {
    margin: 0;
    color: #fff;
    cursor: pointer;
    font-size: 15px;
    line-height: 1.5;
    font-weight: 500;
    letter-spacing: .5px;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    transition: color .2s;
    &:hover { color: #4ecdc4; }
}

.cart-item .price {
    justify-self: center;
    font-weight: 700;
    color: #ff6b35;
    text-align: center;
    font-size: 17px;
    text-shadow: 0 0 10px rgba(255, 107, 53, 0.25);
}

.cart-item .quantity {
    justify-self: center;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    background: rgba(11, 21, 48, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 10px;
    padding: 4px;
}
.cart-item .quantity span {
    min-width: 36px;
    text-align: center;
    font-weight: 700;
    color: #fff;
    font-size: 15px;
}
:deep(.cart-item .quantity .el-button) {
    width: 30px;
    height: 30px;
    padding: 0;
    background: rgba(78, 205, 196, 0.12);
    border: 1px solid rgba(78, 205, 196, 0.3);
    color: #4ecdc4;
    font-weight: 700;
    font-size: 16px;
    border-radius: 6px;
    &:hover:not(.is-disabled) {
        background: rgba(78, 205, 196, 0.25);
        border-color: #4ecdc4;
    }
    &.is-disabled {
        background: rgba(100, 116, 139, 0.15);
        border-color: rgba(100, 116, 139, 0.25);
        color: #64748b;
    }
}

.cart-item .subtotal {
    justify-self: center;
    font-weight: 800;
    color: #ffd166;
    text-align: center;
    font-size: 18px;
    text-shadow: 0 0 12px rgba(255, 209, 102, 0.25);
}

:deep(.cart-item > .el-button--danger) {
    justify-self: center;
    color: #ff6b35 !important;
    font-weight: 600;
    letter-spacing: 1px;
    &:hover {
        background: rgba(255, 107, 53, 0.12);
        color: #ff8c5e !important;
    }
}

/* ========== 底部结算栏 ========== */
.cart-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 22px 28px;
    margin-top: 22px;
    background: rgba(17, 40, 88, 0.75);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 209, 102, 0.25);
    border-radius: 16px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
}
:deep(.cart-footer > .el-button:first-child) {
    background: rgba(11, 21, 48, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.12);
    color: #cbd5e1;
    letter-spacing: 2px;
    &:hover {
        background: rgba(17, 40, 88, 0.9);
        border-color: rgba(78, 205, 196, 0.4);
        color: #4ecdc4;
    }
}
.cart-footer .total {
    display: flex;
    align-items: center;
    gap: 20px;
    color: #cbd5e1;
    font-size: 15px;
    letter-spacing: 2px;
}
.cart-footer .total .total-price {
    font-size: 32px;
    font-weight: 800;
    color: #ff6b35;
    text-shadow: 0 0 16px rgba(255, 107, 53, 0.35);
    letter-spacing: 1px;
}
:deep(.cart-footer .total .el-button--primary) {
    background: linear-gradient(135deg, #ff6b35 0%, #ffd166 100%) !important;
    border: none !important;
    color: #fff !important;
    font-weight: 700;
    letter-spacing: 3px;
    padding: 12px 32px;
    height: auto;
    font-size: 15px;
    box-shadow: 0 10px 28px rgba(255, 107, 53, 0.35);
    &:hover { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(255, 107, 53, 0.45); }
}

/* ========== 响应式 ========== */
@media (max-width: 992px) {
    .cart-header { display: none; }
    .cart-item {
        grid-template-columns: 1fr;
        gap: 12px;
        padding: 20px;
        border-left: 1px solid rgba(255, 255, 255, 0.05);
        border-right: 1px solid rgba(255, 255, 255, 0.05);
        border-top: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 12px;
        margin-bottom: 12px;
        &:last-child { border-radius: 12px; }
    }
    .cart-item .product-info { padding: 0; text-align: center; }
    .cart-footer {
        flex-direction: column;
        gap: 20px;
        text-align: center;
        padding: 20px;
    }
    .cart-footer .total {
        flex-direction: column;
        gap: 10px;
    }
    .empty-inner { padding: 48px 28px; }
}
</style>