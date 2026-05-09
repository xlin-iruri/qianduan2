const VectorChunkModel = require('../models/VectorChunkModel');
const mongoose = require('mongoose');
const { generateEmbedding, cosineSimilarity } = require('./ragService');

// 内存向量存储实现（作为后备）
class MemoryVectorStore {
  constructor() {
    this.chunks = [];
  }

  async addChunk(chunk) {
    this.chunks.push(chunk);
  }

  async searchSimilarVectors(queryVector, topK = 5) {
    if (this.chunks.length === 0) {
      return [];
    }

    // 计算相似度
    const similarities = this.chunks.map(chunk => ({
      chunk,
      score: cosineSimilarity(queryVector, chunk.vector)
    }));

    // 排序并返回前k个
    similarities.sort((a, b) => b.score - a.score);

    return similarities.slice(0, topK).map(item => ({
      content: item.chunk.content,
      score: item.score,
      metadata: item.chunk.metadata,
      id: item.chunk.id || Math.random().toString(36).substr(2, 9)
    }));
  }

  async countDocuments() {
    return this.chunks.length;
  }

  async clear() {
    this.chunks = [];
  }
}

/**
 * 向量存储服务
 * 负责向量的管理和检索
 */
class VectorStoreService {
  constructor() {
    this.name = 'VectorStoreService';
    this.memoryStore = new MemoryVectorStore(); // 内存向量存储作为后备
  }

  /**
   * 获取检索器
   * @returns {Object} 检索器对象
   */
  getRetriever() {
    return {
      search: async (query, topK = 5) => {
        return this.searchSimilarVectors(query, topK);
      },
      addDocument: async (document, metadata) => {
        return this.addDocument(document, metadata);
      },
      clear: async () => {
        return this.clearAllVectors();
      }
    };
  }

  /**
   * 搜索相似向量
   * @param {string} query - 查询文本
   * @param {number} topK - 返回结果数量
   * @returns {Promise<Array>} 相似向量结果
   */
  async searchSimilarVectors(query, topK = 5) {
    try {
      // 生成查询向量
      const queryVector = generateEmbedding(query);
      
      // 尝试从数据库搜索，但设置超时
      try {
        // 使用 Promise.race 实现超时机制
        const chunksPromise = VectorChunkModel.find({}).limit(1000);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Database operation timeout')), 5000)
        );
        
        const chunks = await Promise.race([chunksPromise, timeoutPromise]);
        
        if (chunks.length === 0) {
          // 数据库中没有数据，使用内存存储
          console.log('数据库中没有向量数据，使用内存存储');
          return this.memoryStore.searchSimilarVectors(queryVector, topK);
        }
        
        // 计算相似度
        const similarities = chunks.map(chunk => ({
          chunk,
          score: cosineSimilarity(queryVector, chunk.vector)
        }));
        
        // 排序并返回前k个
        similarities.sort((a, b) => b.score - a.score);
        
        return similarities.slice(0, topK).map(item => ({
          content: item.chunk.content,
          score: item.score,
          metadata: item.chunk.metadata,
          id: item.chunk._id.toString()
        }));
      } catch (dbError) {
        console.error('数据库搜索失败，使用内存存储:', dbError.message);
        // 数据库搜索失败，使用内存存储
        return this.memoryStore.searchSimilarVectors(queryVector, topK);
      }
    } catch (error) {
      console.error('向量搜索失败:', error.message);
      return [];
    }
  }

  /**
   * 添加文档到向量存储
   * @param {string} document - 文档内容
   * @param {Object} metadata - 文档元数据
   * @returns {Promise<Object>} 操作结果
   */
  async addDocument(document, metadata = {}) {
    try {
      // 分块处理
      const chunks = this.splitTextIntoChunks(document);
      
      const addedChunks = [];
      let dbSuccess = true;
      
      for (const chunk of chunks) {
        // 生成向量
        const vector = generateEmbedding(chunk.content);
        
        // 计算内容MD5
        const contentMd5 = this.calculateContentMd5(chunk.content);
        
        // 尝试添加到数据库
        try {
          // 检查是否已存在
          const existingChunk = await VectorChunkModel.findOne({
            contentMd5: contentMd5
          });
          const exists = !!existingChunk;
          
          if (!exists) {
            // 创建向量块
            const vectorChunk = await VectorChunkModel.create({
              documentId: metadata.documentId || new mongoose.Types.ObjectId(),
              chunkIndex: chunk.index,
              content: chunk.content,
              contentMd5: contentMd5,
              vector: vector,
              vectorDimension: vector.length,
              metadata: metadata
            });
            
            addedChunks.push(vectorChunk);
          }
        } catch (dbError) {
          console.error('数据库添加失败，使用内存存储:', dbError.message);
          dbSuccess = false;
          
          // 添加到内存存储
          await this.memoryStore.addChunk({
            id: Math.random().toString(36).substr(2, 9),
            documentId: metadata.documentId || 'memory',
            chunkIndex: chunk.index,
            content: chunk.content,
            contentMd5: contentMd5,
            vector: vector,
            vectorDimension: vector.length,
            metadata: metadata
          });
          
          addedChunks.push({ id: 'memory-' + Math.random().toString(36).substr(2, 9) });
        }
      }
      
      return {
        success: true,
        added: addedChunks.length,
        total: chunks.length,
        storage: dbSuccess ? 'database' : 'memory'
      };
    } catch (error) {
      console.error('添加文档失败:', error.message);
      
      // 尝试添加到内存存储
      try {
        const chunks = this.splitTextIntoChunks(document);
        for (const chunk of chunks) {
          const vector = generateEmbedding(chunk.content);
          await this.memoryStore.addChunk({
            id: Math.random().toString(36).substr(2, 9),
            documentId: metadata.documentId || 'memory',
            chunkIndex: chunk.index,
            content: chunk.content,
            contentMd5: this.calculateContentMd5(chunk.content),
            vector: vector,
            vectorDimension: vector.length,
            metadata: metadata
          });
        }
        
        return {
          success: true,
          added: chunks.length,
          total: chunks.length,
          storage: 'memory'
        };
      } catch (memoryError) {
        console.error('内存存储添加失败:', memoryError.message);
        return {
          success: false,
          error: error.message
        };
      }
    }
  }

  /**
   * 清空所有向量
   * @returns {Promise<Object>} 操作结果
   */
  async clearAllVectors() {
    try {
      // 尝试清空数据库
      try {
        await VectorChunkModel.deleteMany({});
      } catch (dbError) {
        console.error('数据库清空失败:', dbError.message);
      }
      
      // 清空内存存储
      await this.memoryStore.clear();
      
      return {
        success: true
      };
    } catch (error) {
      console.error('清空向量失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 文本分块
   * @param {string} text - 文本内容
   * @param {number} chunkSize - 块大小
   * @param {number} overlap - 重叠大小
   * @returns {Array} 分块结果
   */
  splitTextIntoChunks(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let start = 0;
    
    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      const chunk = text.substring(start, end);
      
      chunks.push({
        index: chunks.length,
        content: chunk,
        start: start,
        end: end
      });
      
      start += chunkSize - overlap;
      if (start >= text.length) break;
    }
    
    return chunks;
  }

  /**
   * 计算内容MD5
   * @param {string} content - 内容
   * @returns {string} MD5哈希值
   */
  calculateContentMd5(content) {
    const crypto = require('crypto');
    return crypto.createHash('md5').update(content).digest('hex');
  }

  /**
   * 获取向量统计信息
   * @returns {Promise<Object>} 统计信息
   */
  async getStats() {
    try {
      // 尝试从数据库获取统计信息
      try {
        const totalChunks = await VectorChunkModel.countDocuments({});
        
        return {
          totalChunks: totalChunks,
          storage: 'database'
        };
      } catch (dbError) {
        console.error('数据库统计失败，使用内存存储统计:', dbError.message);
        
        // 从内存存储获取统计信息
        const totalChunks = await this.memoryStore.countDocuments();
        
        return {
          totalChunks: totalChunks,
          storage: 'memory'
        };
      }
    } catch (error) {
      console.error('获取统计信息失败:', error.message);
      return {
        totalChunks: 0,
        error: error.message
      };
    }
  }
}

module.exports = VectorStoreService;
