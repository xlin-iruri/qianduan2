const mongoose = require('mongoose');

async function testTrueDynamicKnowledgeExpansion() {
  try {
    console.log('=== 测试真正的动态知识库扩展 ===\n');
    console.log('使用智谱AI Embedding API进行语义检索\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功');
    
    // 导入 RAG 服务
    const ragService = require('./services/ragService');
    
    // 初始化 RAG 服务
    await ragService.initializeRAGService();
    console.log('✓ RAG 服务初始化完成\n');
    
    // 测试一个全新的问题（不在预设关键词中）
    const testQuestions = [
      '航模电池如何充电？',
      '模型展示柜怎么选择？',
      '航模有哪些收藏价值？'
    ];
    
    for (const question of testQuestions) {
      console.log(`\n测试问题: "${question}"`);
      console.log('-'.repeat(50));
      
      const result = await ragService.customerServiceChat(question);
      
      console.log('智能客服回答:');
      console.log(result.answer.substring(0, 200) + '...\n');
      
      if (result.answer.includes('无法找到') || result.answer.includes('没有找到')) {
        console.log('❌ 系统无法回答该问题\n');
      } else {
        console.log('✅ 系统能够回答该问题\n');
      }
    }
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

testTrueDynamicKnowledgeExpansion();
