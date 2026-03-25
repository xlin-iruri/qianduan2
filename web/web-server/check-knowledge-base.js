const mongoose = require('mongoose');

async function checkKnowledgeBase() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功\n');
    
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const documents = await KnowledgeDocumentModel.find({});
    
    console.log('=== 当前知识库文档状态 ===\n');
    console.log(`文档总数: ${documents.length}\n`);
    
    documents.forEach((doc, index) => {
      console.log(`文档 ${index + 1}:`);
      console.log(`  标题: ${doc.title}`);
      console.log(`  状态: ${doc.status}`);
      console.log(`  创建时间: ${doc.createdAt}`);
      console.log('');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

checkKnowledgeBase();
