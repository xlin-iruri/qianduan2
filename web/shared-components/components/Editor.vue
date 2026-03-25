<!-- 富文本编辑器组件 -->
<template>
  <div :id="editorId" class="editor-container"></div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, defineEmits, defineProps, ref } from "vue"
import E from "wangeditor" // 引入富文本编辑器

const props = withDefaults(defineProps({
  // 绑定值
  modelValue: {
    type: String,
    default: ''
  },
  // 编辑器ID，用于多个编辑器实例
  editorId: {
    type: String,
    default: 'myeditor'
  },
  // 编辑器高度
  height: {
    type: String,
    default: '300px'
  }
}), {})

const emit = defineEmits(['update:modelValue'])

// 编辑器实例
let editorInstance = null

onMounted(() => {
  // 初始化编辑器
  editorInstance = new E(`#${props.editorId}`)
  
  // 设置编辑器高度
  editorInstance.config.height = props.height
  
  // 创建编辑器
  editorInstance.create()
  
  // 设置初始值
  if (props.modelValue) {
    editorInstance.txt.html(props.modelValue)
  }
  
  // 监听内容变化
  editorInstance.config.onchange = function(newHtml) {
    // 双向绑定，更新父组件数据
    emit('update:modelValue', newHtml)
  }
})

// 组件销毁前，销毁编辑器实例
onBeforeUnmount(() => {
  if (editorInstance) {
    editorInstance.destroy()
    editorInstance = null
  }
})
</script>

<style scoped>
.editor-container {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}
</style>
