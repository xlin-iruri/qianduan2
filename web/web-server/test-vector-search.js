const mongoose = require('mongoose');

async function test() {
  try {
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('数据库连接成功');
    
    // 导入必要的模型和类
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    
    // 加载知识库文档
    const knowledgeDocs = await KnowledgeDocumentModel.find({});
    console.log(`找到 ${knowledgeDocs.length} 个知识库文档`);
    
    // 准备文档数据
    const documents = [];
    
    knowledgeDocs.forEach(doc => {
      if (doc.content && doc.content.length > 0) {
        documents.push({
          pageContent: doc.content,
          metadata: {
            documentId: doc._id.toString(),
            title: doc.title,
            type: 'knowledge'
          }
        });
      }
    });
    
    // 导入 SimpleVectorStore
    const { SimpleVectorStore } = require('./services/ragService');
    
    // 创建向量存储
    const vectorStore = await SimpleVectorStore.fromDocuments(documents);
    console.log('向量存储创建完成，包含', documents.length, '个文档');
    
    // 测试相似度搜索
    console.log('\n=== 测试相似度搜索 ===');
    const searchResults = await vectorStore.similaritySearch('航模运输时如何包装', 5);
    console.log('搜索结果数量:', searchResults.length);
    
    searchResults.forEach((result, index) => {
      console.log(`\n结果 ${index + 1}:`);
      console.log('标题:', result.metadata.title);
      console.log('分数:', result.score);
      console.log('内容预览:', result.pageContent.substring(0, 200) + '...');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

test();