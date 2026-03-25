const { PromptTemplate } = require('@langchain/core/prompts');
const { RunnableSequence } = require('@langchain/core/runnables');
const { StringOutputParser } = require('@langchain/core/output_parsers');
const VectorStoreService = require('./vectorStoreService');
const ChatHistoryService = require('./chatHistoryService');
const { generateWithZhipuAI } = require('./ragService');

/**
 * 统一的 RAG 服务
 * 整合离线和在线流程，使用 LangChain 框架
 */
class UnifiedRagService {
  constructor(config = {}) {
    this.vectorService = new VectorStoreService();
    this.chatHistoryService = new ChatHistoryService();
    
    // 提示词模板
    this.promptTemplate = `
你是一个专业的航模电商客服助手。请基于以下信息回答用户问题。
如果问题与航模无关，请礼貌地引导用户询问航模相关问题。

相关信息:
{context}

聊天历史:
{chat_history}

用户问题: {question}

请用中文回答，语气友好专业。如果推荐商品，请说明推荐理由。
    `.trim();
    
    // 离线模式（不使用历史记录）
    this.offlineMode = config.offlineMode !== false;
    
    // 在线模式（使用历史记录）
    this.onlineMode = config.onlineMode !== false;
  }

  /**
   * 构建检索链
   * @returns {Function} 检索链函数
   */
  buildRetrievalChain() {
    return async (input) => {
      const { question, chat_history = '' } = input;
      
      const docs = await this.vectorService.searchSimilarVectors(question, 3);
      const context = docs.map(r => r.content).join('\n\n');
      
      const prompt = this.promptTemplate
        .replace('{context}', context)
        .replace('{chat_history}', chat_history)
        .replace('{question}', question);
      
      return generateWithZhipuAI(prompt);
    };
  }

  /**
   * 构建在线对话链（带历史记录）
   * @returns {Function} 在线对话链函数
   */
  buildOnlineChain() {
    return async (input) => {
      const { question, sessionId } = input;
      
      const docs = await this.vectorService.searchSimilarVectors(question, 3);
      const context = docs.map(r => r.content).join('\n\n');
      
      let chat_history = '';
      if (sessionId) {
        const messages = await this.chatHistoryService.getMessages(sessionId, 10);
        chat_history = messages
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n');
      }
      
      const prompt = this.promptTemplate
        .replace('{context}', context)
        .replace('{chat_history}', chat_history)
        .replace('{question}', question);
      
      return generateWithZhipuAI(prompt);
    };
  }

  /**
   * 离线查询（不使用历史记录）
   * @param {string} question - 用户问题
   * @returns {Promise<Object>} 查询结果
   */
  async offlineQuery(question) {
    try {
      const chain = this.buildRetrievalChain();
      
      const result = await chain({
        question: question,
        chat_history: ''
      });
      
      // 获取相关文档
      const relevantDocs = await this.vectorService.searchSimilarVectors(question, 3);
      
      return {
        success: true,
        answer: result,
        relevantDocs: relevantDocs,
        mode: 'offline'
      };
    } catch (error) {
      console.error('离线查询失败:', error.message);
      return {
        success: false,
        error: error.message,
        mode: 'offline'
      };
    }
  }

  /**
   * 在线查询（使用历史记录）
   * @param {Object} input - 输入参数
   * @param {string} input.question - 用户问题
   * @param {string} input.sessionId - 会话ID
   * @returns {Promise<Object>} 查询结果
   */
  async onlineQuery(input) {
    try {
      const { question, sessionId } = input;
      
      const chain = this.buildOnlineChain();
      
      const result = await chain({
        question: question,
        sessionId: sessionId
      });
      
      // 获取相关文档
      const relevantDocs = await this.vectorService.searchSimilarVectors(question, 3);
      
      // 保存聊天历史
      if (sessionId) {
        await this.chatHistoryService.addMessage(sessionId, 'user', question);
        await this.chatHistoryService.addMessage(sessionId, 'assistant', result);
      }
      
      return {
        success: true,
        answer: result,
        relevantDocs: relevantDocs,
        mode: 'online'
      };
    } catch (error) {
      console.error('在线查询失败:', error.message);
      return {
        success: false,
        error: error.message,
        mode: 'online'
      };
    }
  }

  /**
   * 统一查询接口（自动选择离线或在线模式）
   * @param {Object} input - 输入参数
   * @param {string} input.question - 用户问题
   * @param {string} input.sessionId - 会话ID（可选）
   * @returns {Promise<Object>} 查询结果
   */
  async query(input) {
    const { question, sessionId } = input;
    
    // 如果有 sessionId，使用在线模式；否则使用离线模式
    if (sessionId && this.onlineMode) {
      return this.onlineQuery(input);
    } else if (this.offlineMode) {
      return this.offlineQuery(question);
    } else {
      return {
        success: false,
        error: '未启用任何查询模式'
      };
    }
  }

  /**
   * 添加文档到向量存储
   * @param {string} document - 文档内容
   * @param {Object} metadata - 文档元数据
   * @returns {Promise<Object>} 操作结果
   */
  async addDocument(document, metadata = {}) {
    return this.vectorService.addDocument(document, metadata);
  }

  /**
   * 获取聊天历史
   * @param {string} sessionId - 会话ID
   * @param {number} limit - 限制数量
   * @returns {Promise<Array>} 聊天历史
   */
  getChatHistory(sessionId, limit = 50) {
    return this.chatHistoryService.getMessages(sessionId, limit);
  }

  /**
   * 清空聊天历史
   * @param {string} sessionId - 会话ID
   * @returns {Promise<Object>} 操作结果
   */
  clearChatHistory(sessionId) {
    return this.chatHistoryService.clearMessages(sessionId);
  }

  /**
   * 获取向量存储统计信息
   * @returns {Promise<Object>} 统计信息
   */
  getVectorStats() {
    return this.vectorService.getStats();
  }

  /**
   * 测试 RAG 服务
   * @returns {Promise<Object>} 测试结果
   */
  async test() {
    try {
      // 测试离线查询
      const offlineResult = await this.offlineQuery('推荐适合新手的航模');
      
      // 测试在线查询
      const onlineResult = await this.onlineQuery({
        question: '电动飞机和油动飞机有什么区别？',
        sessionId: 'test_session'
      });
      
      return {
        success: true,
        offlineTest: offlineResult,
        onlineTest: onlineResult,
        vectorStats: await this.vectorService.getStats()
      };
    } catch (error) {
      console.error('测试失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = UnifiedRagService;
