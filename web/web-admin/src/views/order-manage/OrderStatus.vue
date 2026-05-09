<template>
  <div class="order-status-container">
    <h2>订单状态</h2>
    <el-divider></el-divider>
    
    <!-- ECharts 饼图 -->
    <el-card class="pie-chart-card">
      <div ref="pieChartRef" class="pie-chart"></div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from '../../util/axios.config' // 使用自定义的axios配置
import * as echarts from 'echarts'

// 订单状态统计数据
const statusStats = ref([])

// ECharts 饼图引用
const pieChartRef = ref(null)
let pieChart = null

// 获取订单状态统计
const getStatusStats = async () => {
  try {
    // 直接调用API，axios拦截器会自动添加token
    console.log('开始调用订单状态统计API')
    const res = await axios.get('/adminapi/order/statusStats')
    console.log('API调用成功，响应数据:', res)
    if (res.ActionType === 'OK') {
      statusStats.value = res.data
      // 更新饼图
      nextTick(() => {
        updateChart()
      })
    } else {
      console.log('API返回错误，ActionType不为OK:', res)
      ElMessage.error('获取订单状态统计失败: ' + (res.message || '未知错误'))
      // 使用模拟数据
      useMockData()
    }
  } catch (error) {
    console.error('获取订单状态统计失败:', error)
    console.error('错误详情:', error.response || error.message || error)
    ElMessage.error('获取订单状态统计失败: ' + (error.response?.data?.message || error.message || '网络错误'))
    // 使用模拟数据
    useMockData()
  }
}

// 使用模拟数据
const useMockData = () => {
  console.log('使用模拟数据渲染饼图')
  statusStats.value = [
    { status: 0, count: 12 },
    { status: 1, count: 28 },
    { status: 2, count: 45 },
    { status: 3, count: 89 },
    { status: 4, count: 15 }
  ]
  nextTick(() => {
    updateChart()
  })
}

// 初始化 ECharts 饼图
const initPieChart = () => {
  if (!pieChartRef.value) return
  
  // 销毁已有图表实例
  if (pieChart) {
    pieChart.dispose()
  }
  
  // 创建新的图表实例
  pieChart = echarts.init(pieChartRef.value)
  
  console.log('图表初始化完成')
  
  // 监听窗口大小变化，自适应图表
  window.addEventListener('resize', handleWindowResize)
  
  // 初始化后直接设置图表数据，避免递归调用
  const chartData = statusStats.value.map(stat => ({
    name: stat.statusName || getStatusText(stat.status),
    value: stat.count,
    itemStyle: {
      color: getChartColor(stat.status)
    }
  }))
  
  const option = getBaseOption(chartData)
  pieChart.setOption(option)
  
  console.log('初始化时设置图表数据完成')
}

// 图表基础配置
const getBaseOption = (chartData) => {
  return {
    title: {
      text: '订单状态分布',
      left: 'center',
      textStyle: {
        fontSize: 18,
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#fff',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'middle',
      textStyle: {
        fontSize: 14
      },
      itemGap: 15,
      data: chartData.map(item => item.name)
    },
    series: [
      {
        name: '订单状态',
        type: 'pie',
        radius: ['45%', '75%'],
        center: ['65%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.2)'
        },
        label: {
          show: false
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 24,
            fontWeight: 'bold',
            formatter: '{b}\n{c}单\n({d}%)'
          },
          itemStyle: {
            shadowBlur: 20,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.3)'
          }
        },
        labelLine: {
          show: true
        },
        animationType: 'scale',
        animationEasing: 'elasticOut',
        animationDelay: function (idx) {
          return Math.random() * 200;
        },
        animationDuration: 1000,
        data: chartData
      }
    ]
  }
}

// 更新图表数据
const updateChart = () => {
  console.log('开始更新图表，当前数据:', statusStats.value)
  
  // 如果图表实例不存在，先创建实例
  if (!pieChart) {
    console.log('图表实例不存在，先初始化图表')
    initPieChart()
    return
  }
  
  // 准备数据
  const chartData = statusStats.value.map(stat => {
    const name = stat.statusName || getStatusText(stat.status)
    console.log('处理数据项:', stat, '生成名称:', name, '值:', stat.count)
    return {
      name: name,
      value: stat.count,
      itemStyle: {
        color: getChartColor(stat.status)
      }
    }
  })
  
  console.log('生成的图表数据:', chartData)
  
  // 生成完整的图表配置
  const option = getBaseOption(chartData)
  console.log('生成的图表配置:', option)
  
  // 应用完整配置更新图表
  pieChart.setOption(option, true)
  
  console.log('图表更新完成')
}

// 处理窗口大小变化
const handleWindowResize = () => {
  if (pieChart) {
    pieChart.resize()
  }
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '待支付',
    1: '已支付/待发货',
    2: '已发货',
    3: '已完成',
    4: '已取消'
  }
  return statusMap[status] || '未知状态'
}

// 获取饼图颜色
const getChartColor = (status) => {
  const colorMap = {
    0: '#E6A23C', // 待支付 - 黄色
    1: '#909399', // 已支付/待发货 - 灰色
    2: '#409EFF', // 已发货 - 蓝色
    3: '#67C23A', // 已完成 - 绿色
    4: '#F56C6C'  // 已取消 - 红色
  }
  return colorMap[status] || '#909399'
}

// 页面加载时获取数据
onMounted(() => {
  console.log('页面挂载，开始获取订单状态统计数据')
  getStatusStats()
})

// 页面卸载时清理资源
onUnmounted(() => {
  if (pieChart) {
    pieChart.dispose()
    pieChart = null
  }
  window.removeEventListener('resize', handleWindowResize)
})
</script>

<style scoped>
.order-status-container {
  padding: 20px;
}

.pie-chart-card {
  margin-bottom: 20px;
}

.pie-chart {
  width: 100%;
  height: 500px;
  min-height: 300px;
  max-height: 600px;
  transition: all 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .pie-chart {
    height: 400px;
  }
}

@media (max-width: 480px) {
  .pie-chart {
    height: 350px;
  }
}
</style>