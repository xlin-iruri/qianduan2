const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function demoDynamicKnowledgeExpansion() {
  try {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║       RAG 动态知识库扩展功能演示                           ║');
    console.log('║       使用智谱AI Embedding API 实现真正的语义检索          ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功\n');
    
    // 导入服务
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const ragService = require('./services/ragService');
    
    // 演示问题：售后服务相关
    const testQuestion = '航模购买后可以退换货吗？保修期是多久？';
    
    console.log('【阶段一】测试当前系统能力');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`测试问题: "${testQuestion}"\n`);
    
    // 初始化 RAG 服务
    console.log('正在初始化 RAG 服务...');
    await ragService.initializeRAGService();
    console.log('✓ RAG 服务初始化完成\n');
    
    const result1 = await ragService.customerServiceChat(testQuestion);
    console.log('智能客服回答:');
    console.log(result1.answer);
    console.log('\n');
    
    if (result1.answer.includes('无法找到') || result1.answer.includes('没有找到')) {
      console.log('✓ 符合预期 - 系统当前无法回答售后服务相关问题\n');
    } else {
      console.log('⚠ 系统可能已经包含相关知识\n');
    }
    
    // 上传新文档
    console.log('\n【阶段二】上传新的知识库文档');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('正在上传: "航模售后服务政策.txt"\n');
    
    // 读取文档内容
    const filePath = path.join(__dirname, 'uploads/knowledge/航模售后服务政策.txt');
    const content = fs.readFileSync(filePath, 'utf-8');
    const md5Hash = crypto.createHash('md5').update(content).digest('hex');
    
    // 保存到数据库
    const newDoc = new KnowledgeDocumentModel({
      title: '航模售后服务政策.txt',
      content: content,
      fileType: 'txt',
      filePath: filePath,
      md5Hash: md5Hash,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await newDoc.save();
    console.log('✓ 文档已成功上传到知识库');
    console.log(`  文档ID: ${newDoc._id}`);
    console.log(`  文档大小: ${content.length} 字符\n`);
    
    // 重新初始化 RAG 服务
    console.log('\n【阶段三】系统自动处理新文档');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('正在使用智谱AI Embedding API生成语义向量...\n');
    
    await ragService.initializeRAGService();
    console.log('\n✓ 新文档已完成向量化处理\n');
    
    // 再次测试
    console.log('\n【阶段四】验证动态知识库扩展效果');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`再次测试问题: "${testQuestion}"\n`);
    
    const result2 = await ragService.customerServiceChat(testQuestion);
    console.log('智能客服回答:');
    console.log(result2.answer);
    console.log('\n');
    
    // 判断结果
    const success = !result2.answer.includes('无法找到') && 
                   !result2.answer.includes('没有找到') &&
                   (result2.answer.includes('退换') || 
                    result2.answer.includes('保修') || 
                    result2.answer.includes('售后'));
    
    console.log('\n【演示结果】');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    if (success) {
      console.log('✅ 动态知识库扩展成功！');
      console.log('✅ 系统能够基于新上传的文档正确回答问题');
      console.log('✅ 无需预设关键词，真正的语义理解');
      console.log('\n🎉 演示完成！RAG系统已实现真正的动态知识库扩展能力！');
    } else {
      console.log('❌ 测试失败 - 系统未能正确使用新文档');
    }
    
    // 清理测试数据（可选）
    console.log('\n【清理测试数据】');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('是否清理测试文档？(演示时可选择保留)');
    console.log('当前保留文档，可在后台管理界面手动删除\n');
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

demoDynamicKnowledgeExpansion();
