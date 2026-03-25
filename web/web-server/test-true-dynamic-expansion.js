const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

async function testTrueDynamicExpansion() {
  try {
    console.log('=== 测试真正的动态知识库扩展 ===\n');
    console.log('使用智谱AI Embedding API - 无需预设关键词\n');
    
    // 连接数据库
    await mongoose.connect('mongodb://127.0.0.1:27017/airModel');
    console.log('✓ 数据库连接成功');
    
    // 导入服务
    const KnowledgeDocumentModel = require('./models/KnowledgeDocumentModel');
    const ragService = require('./services/ragService');
    
    // 测试问题：一个完全不在现有知识库中的主题
    const testQuestion = '航模电池如何正确充电和使用？';
    
    console.log(`\n【阶段一】测试问题: "${testQuestion}"`);
    console.log('预期结果: 系统应该无法找到相关信息\n');
    
    // 初始化 RAG 服务
    await ragService.initializeRAGService();
    
    const result1 = await ragService.customerServiceChat(testQuestion);
    console.log('智能客服回答:');
    console.log(result1.answer.substring(0, 200) + '...\n');
    
    if (result1.answer.includes('无法找到') || result1.answer.includes('没有找到')) {
      console.log('✓ 符合预期 - 系统无法回答该问题\n');
    } else {
      console.log('⚠ 系统可能已经包含相关知识\n');
    }
    
    // 创建一个全新的知识库文档
    console.log('【阶段二】上传新的知识库文档: "航模电池使用指南"\n');
    
    const batteryGuide = `航模电池使用指南

一、电池类型介绍

1. 锂聚合物电池（LiPo）
- 最常用的航模电池类型
- 能量密度高，重量轻
- 需要专门的充电器
- 注意：使用不当可能存在安全风险

2. 锂离子电池（Li-ion）
- 安全性较好
- 使用方便
- 适合新手入门

二、充电注意事项

1. 充电前检查
- 检查电池外观是否有鼓包、破损
- 确认电池电压是否正常
- 检查充电器是否匹配

2. 充电环境
- 选择通风良好的地方
- 远离易燃物品
- 不要在无人看管时充电
- 建议使用防火袋

3. 充电参数
- 充电电流不超过电池容量的1C
- 充电电压不要超过额定电压
- 充电时间一般为1-2小时

三、使用注意事项

1. 放电管理
- 不要过度放电，保留20%电量
- 避免大电流长时间放电
- 注意电池温度

2. 存放要求
- 长期不用时保持50%电量
- 存放在干燥阴凉处
- 定期检查电池状态

四、安全警示

1. 禁止事项
- 禁止拆解电池
- 禁止短路正负极
- 禁止高温环境下使用
- 禁止使用损坏的电池

2. 异常处理
- 发现鼓包立即停止使用
- 发现异味立即远离
- 发现发热异常立即断电`;
    
    // 计算MD5
    const md5Hash = crypto.createHash('md5').update(batteryGuide).digest('hex');
    
    // 保存到数据库
    const newDoc = new KnowledgeDocumentModel({
      title: '航模电池使用指南.txt',
      content: batteryGuide,
      fileType: 'txt',
      filePath: path.join(__dirname, 'uploads/knowledge/航模电池使用指南.txt'),
      md5Hash: md5Hash,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await newDoc.save();
    console.log('✓ 新文档已保存到数据库\n');
    
    // 重新初始化 RAG 服务（加载新文档）
    console.log('【阶段三】重新初始化RAG服务...\n');
    await ragService.initializeRAGService();
    console.log('✓ RAG服务已重新初始化\n');
    
    // 再次测试相同问题
    console.log(`【阶段四】再次测试问题: "${testQuestion}"`);
    console.log('预期结果: 系统应该能够基于新文档回答\n');
    
    const result2 = await ragService.customerServiceChat(testQuestion);
    console.log('智能客服回答:');
    console.log(result2.answer);
    
    // 判断结果
    if (!result2.answer.includes('无法找到') && 
        (result2.answer.includes('充电') || 
         result2.answer.includes('电池') || 
         result2.answer.includes('锂'))) {
      console.log('\n✅ 测试成功！系统能够基于新文档回答问题');
      console.log('✅ 真正的动态知识库扩展功能验证成功！');
      console.log('\n🎉 结论：无需预设关键词，上传文档后即可自动识别并回答！');
    } else {
      console.log('\n❌ 测试失败 - 系统未能正确使用新文档');
    }
    
    // 清理测试数据
    await KnowledgeDocumentModel.deleteOne({ _id: newDoc._id });
    console.log('\n测试数据已清理');
    
    process.exit(0);
  } catch (error) {
    console.error('错误:', error);
    process.exit(1);
  }
}

testTrueDynamicExpansion();
