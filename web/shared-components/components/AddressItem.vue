<!-- 地址项组件 -->
<template>
  <div class="address-item">
    <div class="address-header">
      <div class="address-name">{{ address.name }}</div>
      <div class="address-phone">{{ address.phone }}</div>
      <el-tag v-if="address.isDefault" type="primary" size="small">默认</el-tag>
    </div>
    <div class="address-detail">
      {{ address.province }} {{ address.city }} {{ address.district }} {{ address.address }}
    </div>
    <div class="address-actions">
      <el-button 
        v-if="!address.isDefault" 
        type="text" 
        @click="setDefault"
      >
        设置默认
      </el-button>
      <el-button type="text" @click="edit">编辑</el-button>
      <el-button type="text" @click="deleteAddress" style="color: #ff4d4f;">
        删除
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ElMessageBox, ElMessage } from 'element-plus'
import axios from '../util/axios.config'

const props = defineProps({
  // 地址信息
  address: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['edit', 'delete', 'set-default'])

// 设置默认地址
const setDefault = async () => {
  try {
    const token = localStorage.getItem('token')
    const userId = JSON.parse(localStorage.getItem('userInfo'))?.id || ''
    
    const response = await axios.post('http://localhost:3000/setDefaultAddress', {
      userId,
      addressId: props.address._id
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.status === 200) {
      ElMessage.success('默认地址设置成功')
      emit('set-default', props.address._id)
    }
  } catch (error) {
    console.error('设置默认地址失败:', error)
    ElMessage.error('设置默认地址失败')
  }
}

// 编辑地址
const edit = () => {
  emit('edit', props.address)
}

// 删除地址
const deleteAddress = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这个地址吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const token = localStorage.getItem('token')
    const userId = JSON.parse(localStorage.getItem('userInfo'))?.id || ''
    
    const response = await axios.post('http://localhost:3000/deleteAddress', {
      userId,
      addressId: props.address._id
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.status === 200) {
      ElMessage.success('地址删除成功')
      emit('delete', props.address._id)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除地址失败:', error)
      ElMessage.error('删除地址失败')
    }
  }
}
</script>

<style scoped>
.address-item {
  padding: 15px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 15px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.address-name {
  font-weight: bold;
  color: #303133;
}

.address-phone {
  color: #606266;
}

.address-detail {
  margin-bottom: 15px;
  color: #303133;
  line-height: 1.5;
}

.address-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-start;
}
</style>
