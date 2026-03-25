const mongoose = require('mongoose');

async function testDynamicKnowledgeExpansion() {
  try {
    console.log('=== RAG离线流程动态知识库扩展测试 ===\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功');
    
    // 导入 RAG 服务
    const ragService = require('./services/ragService');
    
    // 初始化 RAG 服务
    await ragService.initializeRAGService();
    console.log('✓ RAG 服务初始化完成\n');
    
    // 测试问题：航模维护保养
    const testQuestion = '航模如何进行日常维护保养？';
    
    console.log(`【阶段一】测试问题: "${testQuestion}"`);
    console.log('预期结果: 系统应该无法找到相关信息\n');
    
    const result = await ragService.customerServiceChat(testQuestion);
    
    console.log('智能客服回答:');
    console.log(result.answer);
    console.log('\n相关商品:', result.relatedProducts.length > 0 ? '有' : '无');
    
    // 判断是否包含"无法找到"或类似信息
    if (result.answer.includes('无法找到') || 
        result.answer.includes('没有找到') || 
        result.answer.includes('抱歉')) {
      console.log('\n✓ 测试结果: 符合预期 - 系统无法回答该问题');
    } else {
      console.log('\n✗ 测试结果: 不符合预期 - 系统可能已经包含相关知识');
    }
    
    // 检查当前知识库文档
    console.log('\n=== 当前知识库文档状态 ===');
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const documents = await KnowledgeDocumentModel.find({});
    console.log(`知识库文档总数: ${documents.length}`);
    
    documents.forEach((doc, index) => {
      console.log(`\n文档 ${index + 1}:`);
      console.log(`  标题: ${doc.title}`);
      console.log(`  状态: ${doc.status}`);
      console.log(`  内容长度: ${doc.content?.length || 0} 字符`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

testDynamicKnowledgeExpansion();
