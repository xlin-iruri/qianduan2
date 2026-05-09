const mongoose = require('mongoose');

async function test() {
  try {
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('数据库连接成功');
    
    // 导入 RAG 服务
    const ragService = require('./services/ragService');
    
    // 初始化 RAG 服务
    await ragService.initializeRAGService();
    console.log('RAG 服务初始化完成');
    
    // 测试智能客服
    const result = await ragService.customerServiceChat('长征八号多少钱');
    console.log('智能客服回答:', result);
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

test();