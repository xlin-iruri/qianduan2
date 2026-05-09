const mongoose = require('mongoose');

async function test() {
  try {
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('数据库连接成功');
    
    // 检查知识库文档
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const documents = await KnowledgeDocumentModel.find({});
    console.log('知识库文档数量:', documents.length);
    
    documents.forEach(doc => {
      console.log('文档标题:', doc.title);
      console.log('文档状态:', doc.status);
      console.log('文档内容长度:', doc.content?.length || 0);
      if (doc.content) {
        console.log('内容预览:', doc.content.substring(0, 100) + '...');
      }
      console.log('---');
    });
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

test();