const fs = require('fs').promises;
const crypto = require('crypto');
const path = require('path');
const KnowledgeDocumentModel = require('../models/KnowledgeDocumentModel');
const VectorChunkModel = require('../models/VectorChunkModel');

// 文本分块大小（字符数）
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

/**
 * 计算文件的 MD5 哈希值
 * @param {string} filePath - 文件路径
 * @returns {Promise<string>} MD5 哈希值
 */
async function calculateFileMd5(filePath) {
  try {
    const content = await fs.readFile(filePath);
    return crypto.createHash('md5').update(content).digest('hex');
  } catch (error) {
    throw new Error(`计算文件 MD5 失败: ${error.message}`);
  }
}

/**
 * 计算字符串的 MD5 哈希值
 * @param {string} content - 字符串内容
 * @returns {string} MD5 哈希值
 */
function calculateContentMd5(content) {
  return crypto.createHash('md5').update(content).digest('hex');
}

/**
 * 读取文件内容
 * @param {string} filePath - 文件路径
 * @param {string} fileType - 文件类型
 * @returns {Promise<string>} 文件内容
 */
async function readFileContent(filePath, fileType) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    
    // 根据文件类型进行处理
    switch (fileType.toLowerCase()) {
      case 'md':
      case 'markdown':
        // Markdown 文件，保留原始格式
        return content;
      case 'txt':
        // 纯文本文件
        return content;
      case 'html':
      case 'htm':
        // HTML 文件，去除标签
        return content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      case 'json':
        // JSON 文件，格式化后返回
        try {
          const jsonObj = JSON.parse(content);
          return JSON.stringify(jsonObj, null, 2);
        } catch {
          return content;
        }
      default:
        // 默认按文本处理
        return content;
    }
  } catch (error) {
    throw new Error(`读取文件内容失败: ${error.message}`);
  }
}

/**
 * 将文本分割成块
 * @param {string} text - 文本内容
 * @param {number} chunkSize - 块大小
 * @param {number} overlap - 重叠大小
 * @returns {Array<{content: string, index: number}>} 文本块数组
 */
function splitTextIntoChunks(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const chunks = [];
  let index = 0;
  let position = 0;
  
  while (position < text.length) {
    let endPosition = position + chunkSize;
    
    if (endPosition < text.length) {
      const sentenceEnds = ['。', '！', '？', '.', '!', '?', '\n'];
      let bestEnd = endPosition;
      
      for (let i = endPosition; i > position; i--) {
        if (sentenceEnds.includes(text[i])) {
          bestEnd = i + 1;
          break;
        }
      }
      
      endPosition = bestEnd;
    } else {
      endPosition = text.length;
    }
    
    const chunkContent = text.substring(position, endPosition).trim();
    
    if (chunkContent.length > 0) {
      chunks.push({
        content: chunkContent,
        index: index
      });
      index++;
    }
    
    position = endPosition - overlap;
    
    if (position <= 0 || position >= text.length) {
      position = endPosition;
    }
  }
  
  return chunks;
}

async function splitTextIntoChunksAsync(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  console.log('splitTextIntoChunksAsync 开始, 文本长度:', text.length);
  const chunks = [];
  let index = 0;
  let position = 0;
  let iterations = 0;
  
  while (position < text.length) {
    iterations++;
    let endPosition = position + chunkSize;
    
    if (endPosition < text.length) {
      const sentenceEnds = ['。', '！', '？', '.', '!', '?', '\n'];
      let bestEnd = endPosition;
      
      for (let i = endPosition; i > position; i--) {
        if (sentenceEnds.includes(text[i])) {
          bestEnd = i + 1;
          break;
        }
      }
      
      endPosition = bestEnd;
    } else {
      endPosition = text.length;
    }
    
    const chunkContent = text.substring(position, endPosition).trim();
    
    if (chunkContent.length > 0) {
      chunks.push({
        content: chunkContent,
        index: index
      });
      index++;
    }
    
    const nextPosition = endPosition - overlap;
    
    if (nextPosition <= position || nextPosition >= text.length) {
      position = endPosition;
    } else {
      position = nextPosition;
    }
    
    if (iterations % 100 === 0) {
      console.log(`splitTextIntoChunksAsync 迭代 ${iterations}, position: ${position}/${text.length}`);
      await new Promise(resolve => setImmediate(resolve));
    }
  }
  
  console.log('splitTextIntoChunksAsync 完成, 迭代次数:', iterations, '块数:', chunks.length);
  return chunks;
}

async function generateEmbeddingAsync(text) {
  await new Promise(resolve => setTimeout(resolve, 0));
  
  const keywords = [
    '飞机', '直升机', '火箭', '卫星', '飞船', '模型', '遥控', '电动', '油动',
    '初学者', '专业', '儿童', '成人', '入门', '高级', '竞赛', '玩具',
    '塑料', '金属', '木质', '碳纤维', '泡沫', '小型', '大型', '中型',
    '便宜', '实惠', '高端', '豪华', '经济', '耐用', '易操控', '稳定',
    '航模', '无人机', '飞行器', '发动机', '电池', '遥控器', '螺旋桨',
    '起飞', '降落', '飞行', '操控', '维修', '保养', '配件', '零件',
    '速度', '高度', '距离', '时间', '重量', '尺寸', '比例', '材质',
    '新手', '入门', '进阶', '专业', '比赛', '娱乐', '收藏', '礼品',
    '长征', '航天', '空间站', '神舟', '玉兔', '嫦娥', '天宫', '风云',
    '价格', '多少钱', '规格', '特点', '介绍', '推荐', '购买',
    '退货', '退款', '商品', '包装', '快递', '物流', '签收', '客服', '验收', '定制', '运输', '安全', '保护'
  ];
  
  const textLower = text.toLowerCase();
  const vector = keywords.map(keyword => {
    const regex = new RegExp(keyword, 'g');
    const matches = textLower.match(regex);
    return matches ? matches.length : 0;
  });
  
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    return vector.map(val => val / magnitude);
  }
  
  return vector;
}

/**
 * 简单的文本向量化（基于关键词的模拟向量化）
 * 后续可以替换为真实的 Embedding API
 * @param {string} text - 文本内容
 * @returns {Array<number>} 向量
 */
function generateEmbedding(text) {
  // 提取关键词并创建简单向量
  const keywords = [
    '飞机', '直升机', '火箭', '卫星', '飞船', '模型', '遥控', '电动', '油动',
    '初学者', '专业', '儿童', '成人', '入门', '高级', '竞赛', '玩具',
    '塑料', '金属', '木质', '碳纤维', '泡沫', '小型', '大型', '中型',
    '便宜', '实惠', '高端', '豪华', '经济', '耐用', '易操控', '稳定',
    '航模', '无人机', '飞行器', '发动机', '电池', '遥控器', '螺旋桨',
    '起飞', '降落', '飞行', '操控', '维修', '保养', '配件', '零件',
    '速度', '高度', '距离', '时间', '重量', '尺寸', '比例', '材质',
    '新手', '入门', '进阶', '专业', '比赛', '娱乐', '收藏', '礼品',
    '长征', '航天', '空间站', '神舟', '玉兔', '嫦娥', '天宫', '风云',
    '价格', '多少钱', '规格', '特点', '介绍', '推荐', '购买'
  ];
  
  const textLower = text.toLowerCase();
  const vector = keywords.map(keyword => {
    const regex = new RegExp(keyword, 'g');
    const matches = textLower.match(regex);
    return matches ? matches.length : 0;
  });
  
  // 归一化向量
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    return vector.map(val => val / magnitude);
  }
  
  return vector;
}

function getVectorDimension() {
  return 77;
}

/**
 * 处理文档（离线流程）
 * @param {string} documentId - 文档ID
 */
async function processDocument(documentId) {
  let document = null;
  try {
    document = await KnowledgeDocumentModel.findById(documentId);
    if (!document) {
      throw new Error('文档不存在');
    }
    
    console.log(`开始处理文档: ${document.title}`);
    
    await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
      status: 'processing',
      processProgress: 0,
      processMessage: '开始处理文档...'
    });
    
    const content = await readFileContent(document.filePath, document.fileType);
    console.log(`读取文件内容完成，长度: ${content.length}`);
    
    await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
      content: content,
      processProgress: 30,
      processMessage: '文本分块...'
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
    
    const chunks = await splitTextIntoChunksAsync(content);
    console.log(`文本分块完成，共 ${chunks.length} 个块`);
    
    if (chunks.length === 0) {
      throw new Error('文档内容为空或无法分块');
    }
    
    await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
      chunkCount: chunks.length,
      processProgress: 50,
      processMessage: '生成向量...'
    });
    
    let vectorCount = 0;
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const contentMd5 = calculateContentMd5(chunk.content);
      
      try {
        const exists = await VectorChunkModel.existsByContentMd5(contentMd5);
        if (exists) {
          console.log(`块 ${chunk.index} 已存在，跳过`);
          continue;
        }
        
        await new Promise(resolve => setTimeout(resolve, 0));
        
        const vector = await generateEmbeddingAsync(chunk.content);
        
        await VectorChunkModel.create({
          documentId: document._id,
          chunkIndex: chunk.index,
          content: chunk.content,
          contentMd5: contentMd5,
          vector: vector,
          vectorDimension: vector.length,
          metadata: {
            documentTitle: document.title,
            fileType: document.fileType
          }
        });
        
        vectorCount++;
        console.log(`块 ${i + 1}/${chunks.length} 处理完成`);
      } catch (chunkError) {
        console.error(`处理块 ${i} 失败:`, chunkError.message);
        continue;
      }
      
      if (i % 5 === 0) {
        const progress = 50 + Math.floor((i / chunks.length) * 50);
        await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
          processProgress: progress,
          processMessage: `已处理 ${i + 1}/${chunks.length} 个块...`
        });
      }
      
      if (global.gc) {
        global.gc();
      }
    }
    
    await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
      status: 'completed',
      processProgress: 100,
      processMessage: `处理完成！共生成 ${vectorCount} 个向量`,
      vectorCount: vectorCount
    });
    
    console.log(`文档 ${document.title} 处理完成，共生成 ${vectorCount} 个向量`);
    
  } catch (error) {
    console.error(`处理文档 ${documentId} 失败:`, error);
    
    if (document) {
      try {
        await KnowledgeDocumentModel.findByIdAndUpdate(documentId, {
          status: 'failed',
          processMessage: `处理失败: ${error.message}`
        });
      } catch (updateError) {
        console.error('更新文档状态失败:', updateError);
      }
    }
    
    throw error;
  }
}

/**
 * 删除文档及其向量
 * @param {string} documentId - 文档ID
 */
async function deleteDocument(documentId) {
  try {
    // 删除向量块
    await VectorChunkModel.deleteByDocumentId(documentId);
    
    // 删除文档记录
    await KnowledgeDocumentModel.findByIdAndDelete(documentId);
    
    console.log(`文档 ${documentId} 及其向量已删除`);
  } catch (error) {
    console.error(`删除文档 ${documentId} 失败:`, error);
    throw error;
  }
}

/**
 * 获取文档处理状态
 * @param {string} documentId - 文档ID
 * @returns {Promise<Object>} 处理状态
 */
async function getDocumentStatus(documentId) {
  const document = await KnowledgeDocumentModel.findById(documentId);
  if (!document) {
    throw new Error('文档不存在');
  }
  
  return {
    id: document._id,
    title: document.title,
    status: document.status,
    progress: document.processProgress,
    message: document.processMessage,
    chunkCount: document.chunkCount,
    vectorCount: document.vectorCount,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt
  };
}

/**
 * 获取所有文档列表
 * @param {Object} filters - 过滤条件
 * @returns {Promise<Array>} 文档列表
 */
async function getDocumentList(filters = {}) {
  const documents = await KnowledgeDocumentModel.find(filters)
    .sort({ createdAt: -1 })
    .select('-content');  // 不返回内容字段
  
  return documents.map(doc => ({
    _id: doc._id,
    id: doc._id,
    title: doc.title,
    fileType: doc.fileType,
    fileSize: doc.fileSize,
    md5Hash: doc.md5Hash,
    status: doc.status,
    progress: doc.processProgress,
    message: doc.processMessage,
    chunkCount: doc.chunkCount,
    vectorCount: doc.vectorCount,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  }));
}

module.exports = {
  calculateFileMd5,
  calculateContentMd5,
  readFileContent,
  splitTextIntoChunks,
  generateEmbedding,
  processDocument,
  deleteDocument,
  getDocumentStatus,
  getDocumentList
};
