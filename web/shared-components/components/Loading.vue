<!-- 通用加载骨架组件 -->
<template>
  <div class="loading-skeleton">
    <el-skeleton :rows="rows" animated :throttle="throttle" />
  </div>
</template>

<script setup>
const props = defineProps({
  // 骨架行数
  rows: {
    type: Number,
    default: 6
  },
  // 节流时间
  throttle: {
    type: Number,
    default: 0
  }
})
</script>

<style scoped>
.loading-skeleton {
  padding: 20px;
}
</style>
