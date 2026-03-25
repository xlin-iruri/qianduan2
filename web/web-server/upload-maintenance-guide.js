const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function uploadMaintenanceGuide() {
  try {
    console.log('=== 上传航模维护保养指南到知识库 ===\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功');
    
    // 导入模型
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    
    // 读取文档内容
    const fileName = '航模维护保养指南.txt';
    const filePath = path.join(__dirname, 'uploads/knowledge', fileName);
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // 计算MD5哈希
    const md5Hash = crypto.createHash('md5').update(content).digest('hex');
    
    console.log(`文档路径: ${filePath}`);
    console.log(`文档大小: ${content.length} 字符`);
    console.log(`MD5哈希: ${md5Hash}\n`);
    
    // 创建知识库文档记录
    const newDoc = new KnowledgeDocumentModel({
      title: fileName,
      content: content,
      fileType: 'txt',
      filePath: filePath,
      md5Hash: md5Hash,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await newDoc.save();
    
    console.log('✓ 知识库文档已保存到数据库');
    console.log(`文档ID: ${newDoc._id}`);
    console.log(`文档标题: ${newDoc.title}`);
    console.log(`文档状态: ${newDoc.status}`);
    
    // 验证保存成功
    const savedDoc = await KnowledgeDocumentModel.findById(newDoc._id);
    console.log(`\n验证: 文档内容长度 = ${savedDoc.content.length} 字符`);
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

uploadMaintenanceGuide();
