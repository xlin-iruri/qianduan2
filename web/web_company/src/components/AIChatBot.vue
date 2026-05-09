<template>
  <div class="ai-chatbot">
    <!-- 聊天窗口 -->
    <el-card v-if="isOpen" class="chat-window" shadow="always">
      <template #header>
        <div class="chat-header">
          <span><el-icon><Service /></el-icon> 智能客服</span>
          <el-button type="text" @click="toggleChat">
            <el-icon><Close /></el-icon>
          </el-button>
        </div>
      </template>

      <div class="chat-messages" ref="messagesContainer">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          :class="['message', msg.type]"
        >
          <div class="message-content">
            <el-avatar
              :size="32"
              :src="msg.type === 'user' ? userAvatar : aiAvatar"
            />
            <div class="message-bubble">
              <p>{{ msg.content }}</p>
            </div>
          </div>

          <!-- 推荐商品 -->
          <div v-if="msg.products && msg.products.length > 0" class="recommended-products">
            <el-divider content-position="left">推荐商品</el-divider>
            <div class="product-list">
              <div
                v-for="product in msg.products"
                :key="product.productId"
                class="product-item"
                @click="goToProduct(product.productId)"
              >
                <img :src="product.image ? `http://localhost:3005${product.image}` : '/default-product.png'" />
                <div class="product-detail">
                  <span class="name">{{ product.name }}</span>
                  <span class="price">¥{{ product.price }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="loading" class="message ai">
          <div class="message-content">
            <el-avatar :size="32" :src="aiAvatar" />
            <div class="message-bubble typing">
              <span class="dot"></span>
              <span class="dot"></span>
              <span class="dot"></span>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-input">
        <el-input
          v-model="inputMessage"
          placeholder="请输入您的问题..."
          @keyup.enter="sendMessage"
          :disabled="loading"
        >
          <template #append>
            <el-button @click="sendMessage" :loading="loading" type="primary">
              发送
            </el-button>
          </template>
        </el-input>
      </div>

      <!-- 快捷问题 -->
      <div class="quick-questions">
        <el-tag
          v-for="question in quickQuestions"
          :key="question"
          size="small"
          effect="plain"
          class="quick-tag"
          @click="askQuickQuestion(question)"
        >
          {{ question }}
        </el-tag>
      </div>
    </el-card>

    <!-- 悬浮按钮 -->
    <el-button
      v-else
      class="chat-float-btn"
      type="primary"
      circle
      size="large"
      @click="toggleChat"
    >
      <el-icon><Service /></el-icon>
    </el-button>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Service, Close } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import service from '@/util/axios.config'

const router = useRouter()
const isOpen = ref(false)
const inputMessage = ref('')
const messages = ref([])
const loading = ref(false)
const messagesContainer = ref(null)

const userAvatar = 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
const aiAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const quickQuestions = [
  '长征2号火箭多少钱？',
  '推荐一款火箭模型',
  '有什么卫星模型？',
  '神舟十二号的特点',
  '空间站模型介绍'
]

// 切换聊天窗口
const toggleChat = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value && messages.value.length === 0) {
    // 添加欢迎消息
    messages.value.push({
      type: 'ai',
      content: '您好！我是您的航模智能助手，可以帮您：\n1. 推荐适合的商品\n2. 解答航模相关问题\n3. 提供购买建议\n\n请问有什么可以帮您的？',
      products: []
    })
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || loading.value) return

  const question = inputMessage.value.trim()
  messages.value.push({
    type: 'user',
    content: question,
    products: []
  })

  inputMessage.value = ''
  loading.value = true
  scrollToBottom()

  try {
    // 构建聊天历史
    const history = messages.value
      .filter(m => m.type === 'user' || m.type === 'ai')
      .slice(-6, -1)
      .map(m => `${m.type === 'user' ? '用户' : '助手'}: ${m.content}`)
      .join('\n')

    const response = await service.post('/api/rag/chat', {
      question,
      history
    })

    if (response.code === 200) {
      messages.value.push({
        type: 'ai',
        content: response.data.answer,
        products: response.data.relatedProducts || []
      })
    }
  } catch (error) {
    console.error('对话失败:', error)
    messages.value.push({
      type: 'ai',
      content: '抱歉，我暂时无法回答您的问题，请稍后再试。',
      products: []
    })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

// 快捷问题
const askQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

// 跳转到商品详情
const goToProduct = (productId) => {
  router.push(`/product/${productId}`)
  isOpen.value = false
}

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

onMounted(() => {
  // 检查 RAG 服务状态
  service.get('/api/rag/status').catch(() => {
    console.log('RAG 服务检查失败')
  })
})
</script>

<style scoped>
/* ========== 深空航天主题 · 智能客服 ========== */
.ai-chatbot {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
}

/* 悬浮按钮 - 渐变 + 发光 */
.chat-float-btn {
  width: 64px !important;
  height: 64px !important;
  font-size: 26px !important;
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%) !important;
  border: none !important;
  color: #0b1530 !important;
  box-shadow: 0 8px 28px rgba(78, 205, 196, 0.45),
              0 0 0 4px rgba(78, 205, 196, 0.12) !important;
  transition: transform .25s ease, box-shadow .25s ease;
}
.chat-float-btn:hover {
  transform: translateY(-3px) scale(1.04);
  box-shadow: 0 14px 36px rgba(78, 205, 196, 0.55),
              0 0 0 6px rgba(78, 205, 196, 0.18) !important;
}

/* 对话窗口外壳 - 玻璃拟态 */
.chat-window {
  width: 400px;
  height: 580px;
  display: flex;
  flex-direction: column;
  border-radius: 18px !important;
  overflow: hidden;
  background: linear-gradient(180deg, rgba(17, 40, 88, 0.92) 0%, rgba(11, 21, 48, 0.94) 100%) !important;
  border: 1px solid rgba(78, 205, 196, 0.25) !important;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5),
              0 0 0 1px rgba(78, 205, 196, 0.08) inset !important;
  backdrop-filter: blur(14px);
}

.chat-window :deep(.el-card__header) {
  padding: 16px 20px !important;
  border-bottom: 1px solid rgba(78, 205, 196, 0.18) !important;
  background: linear-gradient(180deg, rgba(78, 205, 196, 0.08), transparent);
}

.chat-window :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
  background: transparent;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  letter-spacing: 2px;
  color: #fff;
}

.chat-header span {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
}
.chat-header :deep(.el-icon) { color: #4ecdc4; }
.chat-header :deep(.el-button--text) { color: #94a3b8 !important; }
.chat-header :deep(.el-button--text:hover) { color: #4ecdc4 !important; }

/* 消息区 */
.chat-messages {
  flex: 1;
  min-height: 0;
  max-height: 360px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 18px;
  background:
    radial-gradient(ellipse 80% 50% at 50% 0%, rgba(78, 205, 196, 0.05), transparent 70%),
    transparent;
}
.chat-messages::-webkit-scrollbar { width: 6px; }
.chat-messages::-webkit-scrollbar-thumb { background: rgba(78, 205, 196, 0.25); border-radius: 3px; }

.message { margin-bottom: 16px; }

.message-content {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.message.user .message-content {
  flex-direction: row-reverse;
}

.message :deep(.el-avatar) {
  background: linear-gradient(135deg, #4ecdc4, #7ee8df);
  color: #0b1530;
  border: 1px solid rgba(78, 205, 196, 0.4);
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.25);
}

.message-bubble {
  max-width: 72%;
  padding: 11px 16px;
  border-radius: 14px;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.6;
}

.message.ai .message-bubble {
  background: rgba(11, 21, 48, 0.7);
  color: #e2e8f0;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-top-left-radius: 4px;
}

.message.user .message-bubble {
  background: linear-gradient(135deg, #4ecdc4 0%, #7ee8df 100%);
  color: #0b1530;
  font-weight: 500;
  border-top-right-radius: 4px;
  box-shadow: 0 4px 14px rgba(78, 205, 196, 0.3);
}

.message-bubble p {
  margin: 0;
  white-space: pre-wrap;
}

.typing {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 14px 18px;
}
.dot {
  width: 7px;
  height: 7px;
  background: #4ecdc4;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}
.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); opacity: .4; }
  40% { transform: scale(1); opacity: 1; }
}

/* 推荐商品 */
.recommended-products {
  margin-top: 12px;
  margin-left: 42px;
}
.recommended-products :deep(.el-divider__text) {
  background: transparent !important;
  color: #4ecdc4 !important;
  font-size: 12px;
  letter-spacing: 2px;
}
.recommended-products :deep(.el-divider) {
  border-top-color: rgba(78, 205, 196, 0.25) !important;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: rgba(11, 21, 48, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s ease;
}
.product-item:hover {
  background: rgba(78, 205, 196, 0.1);
  border-color: rgba(78, 205, 196, 0.4);
  transform: translateX(2px);
}

.product-item img {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border-radius: 6px;
  background: #0a0e27;
}

.product-detail {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.product-detail .name {
  font-size: 13px;
  color: #e2e8f0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.product-detail .price {
  color: #ff6b35;
  font-weight: 700;
  font-size: 14px;
  text-shadow: 0 0 8px rgba(255, 107, 53, 0.3);
}

/* 输入区 */
.chat-input {
  padding: 14px 16px;
  border-top: 1px solid rgba(78, 205, 196, 0.18);
  background: rgba(11, 21, 48, 0.6);
}
.chat-input :deep(.el-input__wrapper) {
  background: rgba(11, 21, 48, 0.8) !important;
  box-shadow: 0 0 0 1px rgba(78, 205, 196, 0.2) inset !important;
  border-radius: 10px !important;
}
.chat-input :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px rgba(78, 205, 196, 0.4) inset !important;
}
.chat-input :deep(.el-input__inner) {
  color: #fff !important;
}
.chat-input :deep(.el-input__inner::placeholder) { color: #64748b; }
.chat-input :deep(.el-input-group__append) {
  background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
  color: #0b1530 !important;
  border: none !important;
  font-weight: 700;
  letter-spacing: 2px;
}
.chat-input :deep(.el-input-group__append .el-button) {
  color: #0b1530 !important;
  font-weight: 700;
}

/* 快捷问题 */
.quick-questions {
  padding: 12px 16px 14px;
  border-top: 1px solid rgba(78, 205, 196, 0.12);
  background: rgba(11, 21, 48, 0.4);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-tag {
  cursor: pointer;
  background: rgba(78, 205, 196, 0.08) !important;
  border: 1px solid rgba(78, 205, 196, 0.3) !important;
  color: #4ecdc4 !important;
  border-radius: 14px !important;
  padding: 0 12px !important;
  height: 26px !important;
  line-height: 24px !important;
  font-size: 12px !important;
  transition: all .2s ease;
}
.quick-tag:hover {
  background: linear-gradient(135deg, #4ecdc4, #7ee8df) !important;
  color: #0b1530 !important;
  border-color: transparent !important;
  transform: translateY(-1px);
}
</style>
