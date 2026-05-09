const mongoose = require('mongoose');

async function test() {
  try {
    console.log('开始测试智能客服...');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('数据库连接成功');
    
    // 导入 RAG 服务
    const ragService = require('./services/ragService');
    console.log('RAG 服务导入成功');
    
    // 初始化 RAG 服务
    console.log('正在初始化 RAG 服务...');
    await ragService.initializeRAGService();
    console.log('RAG 服务初始化完成');
    
    // 测试智能客服
    console.log('\n=== 测试智能客服 ===');
    console.log('正在测试问题: 航模运输时如何包装');
    const result = await ragService.customerServiceChat('航模运输时如何包装');
    console.log('智能客服回答:', result.answer);
    console.log('相关商品:', result.relatedProducts);
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    console.error('错误堆栈:', error.stack);
    process.exit(1);
  }
}

test();