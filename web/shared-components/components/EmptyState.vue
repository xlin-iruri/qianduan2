<!-- 通用空状态组件 -->
<template>
  <div class="empty-state">
    <el-empty :description="description">
      <el-button v-if="showButton" type="primary" @click="handleButtonClick">
        {{ buttonText }}
      </el-button>
    </el-empty>
  </div>
</template>

<script setup>
const props = defineProps({
  // 空状态描述
  description: {
    type: String,
    default: '暂无数据'
  },
  // 是否显示按钮
  showButton: {
    type: Boolean,
    default: false
  },
  // 按钮文字
  buttonText: {
    type: String,
    default: '去看看'
  }
})

const emit = defineEmits(['button-click'])

// 处理按钮点击事件
const handleButtonClick = () => {
  emit('button-click')
}
</script>

<style scoped>
.empty-state {
  text-align: center;
  padding: 40px 0;
}
</style>
