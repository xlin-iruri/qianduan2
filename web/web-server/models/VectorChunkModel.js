const mongoose = require('mongoose');

// 向量块模型（存储文本分块和对应的向量）
const vectorChunkSchema = new mongoose.Schema({
  // 关联的文档ID
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'KnowledgeDocument',
    required: true,
    index: true
  },
  
  // 块索引（在文档中的顺序）
  chunkIndex: {
    type: Number,
    required: true
  },
  
  // 文本内容
  content: {
    type: String,
    required: true
  },
  
  // 文本内容的 MD5（用于去重）
  contentMd5: {
    type: String,
    required: true,
    index: true
  },
  
  // 向量数据（存储为数组）
  vector: {
    type: [Number],
    required: true,
    index: true  // 用于向量搜索
  },
  
  // 向量维度
  vectorDimension: {
    type: Number,
    default: 1536  // OpenAI text-embedding-ada-002 的维度
  },
  
  // 元数据（如页码、章节等）
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  
  // 创建时间
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// 复合索引：确保同一文档的块索引唯一
vectorChunkSchema.index({ documentId: 1, chunkIndex: 1 }, { unique: true });

// 静态方法：根据文档ID查找所有块
vectorChunkSchema.statics.findByDocumentId = function(documentId) {
  return this.find({ documentId }).sort({ chunkIndex: 1 });
};

// 静态方法：根据内容MD5查找块（用于去重）
vectorChunkSchema.statics.findByContentMd5 = function(contentMd5) {
  return this.findOne({ contentMd5 });
};

// 静态方法：检查内容MD5是否已存在
vectorChunkSchema.statics.existsByContentMd5 = async function(contentMd5) {
  const count = await this.countDocuments({ contentMd5 });
  return count > 0;
};

// 静态方法：删除文档的所有块
vectorChunkSchema.statics.deleteByDocumentId = function(documentId) {
  return this.deleteMany({ documentId });
};

module.exports = mongoose.model('VectorChunk', vectorChunkSchema);
