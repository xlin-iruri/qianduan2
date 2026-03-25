const mongoose = require('mongoose');

// 知识库文档模型
const knowledgeDocumentSchema = new mongoose.Schema({
  // 文档标题
  title: {
    type: String,
    required: true,
    trim: true
  },
  
  // 文档内容（原始内容）
  content: {
    type: String,
    required: true
  },
  
  // 文件类型
  fileType: {
    type: String,
    enum: ['txt', 'md', 'pdf', 'doc', 'docx', 'html', 'json'],
    required: true
  },
  
  // 文件路径
  filePath: {
    type: String,
    required: true
  },
  
  // 文件大小（字节）
  fileSize: {
    type: Number,
    default: 0
  },
  
  // MD5 哈希值（用于去重）
  md5Hash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // 文档状态
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  
  // 处理进度
  processProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  
  // 处理结果信息
  processMessage: {
    type: String,
    default: ''
  },
  
  // 分块数量
  chunkCount: {
    type: Number,
    default: 0
  },
  
  // 向量数量
  vectorCount: {
    type: Number,
    default: 0
  },
  
  // 元数据
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // 更新时间
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 更新时间中间件
knowledgeDocumentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// 静态方法：根据 MD5 查找文档
knowledgeDocumentSchema.statics.findByMd5 = function(md5Hash) {
  return this.findOne({ md5Hash });
};

// 静态方法：检查 MD5 是否已存在
knowledgeDocumentSchema.statics.existsByMd5 = async function(md5Hash) {
  const count = await this.countDocuments({ md5Hash });
  return count > 0;
};

module.exports = mongoose.model('KnowledgeDocument', knowledgeDocumentSchema);
