const mongoose = require('mongoose');

async function testAfterUpload() {
  try {
    console.log('=== RAG离线流程动态知识库扩展测试 - 上传后验证 ===\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功');
    
    // 检查知识库文档状态
    console.log('【阶段三】验证文档处理状态\n');
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const documents = await KnowledgeDocumentModel.find({});
    
    console.log(`知识库文档总数: ${documents.length}\n`);
    
    documents.forEach((doc, index) => {
      console.log(`文档 ${index + 1}:`);
      console.log(`  标题: ${doc.title}`);
      console.log(`  状态: ${doc.status}`);
      console.log(`  内容长度: ${doc.content?.length || 0} 字符`);
      console.log(`  创建时间: ${doc.createdAt}`);
      console.log('');
    });
    
    // 导入 RAG 服务
    const ragService = require('./services/ragService');
    
    // 重新初始化 RAG 服务（加载新的知识库文档）
    console.log('【阶段四】重新初始化RAG服务...\n');
    await ragService.initializeRAGService();
    console.log('✓ RAG 服务重新初始化完成\n');
    
    // 测试问题：航模维护保养
    const testQuestion = '航模如何进行日常维护保养？';
    
    console.log(`测试问题: "${testQuestion}"`);
    console.log('预期结果: 系统应该能够基于新上传的文档回答\n');
    
    const result = await ragService.customerServiceChat(testQuestion);
    
    console.log('智能客服回答:');
    console.log(result.answer);
    console.log('\n相关商品:', result.relatedProducts.length > 0 ? '有' : '无');
    
    // 判断是否包含维护保养相关信息
    if (!result.answer.includes('无法找到') && 
        !result.answer.includes('没有找到') && 
        (result.answer.includes('清洁') || 
         result.answer.includes('保养') || 
         result.answer.includes('存放'))) {
      console.log('\n✅ 测试结果: 成功 - 系统能够基于新文档回答问题');
      console.log('✅ 动态知识库扩展功能验证成功！');
    } else {
      console.log('\n❌ 测试结果: 失败 - 系统未能正确使用新文档');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

testAfterUpload();
