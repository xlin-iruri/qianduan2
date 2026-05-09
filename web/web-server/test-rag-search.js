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
    console.log('\n=== 测试智能客服 ===');
    const result = await ragService.customerServiceChat('航模运输时如何包装');
    console.log('智能客服回答:', result.answer);
    console.log('相关商品:', result.relatedProducts);
    
    // 直接测试向量存储的相似度搜索（如果可用）
    console.log('\n=== 检查知识库文档 ===');
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const documents = await KnowledgeDocumentModel.find({});
    console.log('知识库文档数量:', documents.length);
    documents.forEach(doc => {
      console.log('文档标题:', doc.title);
      console.log('文档状态:', doc.status);
      console.log('文档内容长度:', doc.content?.length || 0);
      console.log('---');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}