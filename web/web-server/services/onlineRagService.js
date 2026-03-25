const VectorStoreService = require('./vectorStoreService');
const ChatHistoryService = require('./chatHistoryService');
const { generateWithZhipuAI } = require('./ragService');

/**
 * 在线 RAG 服务
 * 集成向量检索、提示词、模型和聊天历史
 */
class OnlineRagService {
  constructor() {
    this.vectorService = new VectorStoreService();
    this.chatHistoryService = new ChatHistoryService();
    this.promptTemplate = this.getDefaultPromptTemplate();
  }

  /**
   * 获取默认提示词模板
   * @returns {string} 提示词模板
   */
  getDefaultPromptTemplate() {
    return `
你是一个专业的航模电商客服助手。请基于以下信息回答用户问题。
如果问题与航模无关，请礼貌地引导用户询问航模相关问题。

相关信息:
{context}

聊天历史:
{chat_history}

用户问题: {question}

请用中文回答，语气友好专业。如果推荐商品，请说明推荐理由。
    `.trim();
  }

  /**
   * 获取执行链
   * @returns {Object} 执行链
   */
  getChain() {
    return {
      invoke: async (input) => {
        return this.processQuery(input);
      }
    };
  }

  /**
   * 处理用户查询
   * @param {Object} input - 输入参数
   * @param {string} input.question - 用户问题
   * @param {string} input.sessionId - 会话ID
   * @param {string} input.chatHistory - 聊天历史（可选）
   * @returns {Promise<Object>} 处理结果
   */
  async processQuery(input) {
    try {
      const { question, sessionId, chatHistory = '' } = input;
      
      // 1. 从向量存储中检索相关内容
      const relevantDocs = await this.vectorService.searchSimilarVectors(question, 3);
      
      // 2. 构建上下文
      const context = relevantDocs.map(doc => doc.content).join('\n\n');
      
      // 3. 获取聊天历史
      let history = chatHistory;
      if (sessionId) {
        const historyMessages = await this.chatHistoryService.getMessages(sessionId, 10);
        history = historyMessages
          .map(msg => `${msg.role}: ${msg.content}`)
          .join('\n');
      }
      
      // 4. 构建提示词
      const prompt = this.promptTemplate
        .replace('{context}', context)
        .replace('{chat_history}', history)
        .replace('{question}', question);
      
      // 5. 生成回答
      const answer = await generateWithZhipuAI(prompt);
      
      // 6. 保存聊天历史
      if (sessionId) {
        await this.chatHistoryService.addMessage(sessionId, 'user', question);
        await this.chatHistoryService.addMessage(sessionId, 'assistant', answer);
      }
      
      return {
        success: true,
        answer: answer,
        relevantDocs: relevantDocs,
        context: context
      };
    } catch (error) {
      console.error('处理查询失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 向向量存储添加文档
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
  async getChatHistory(sessionId, limit = 50) {
    return this.chatHistoryService.getMessages(sessionId, limit);
  }

  /**
   * 清空聊天历史
   * @param {string} sessionId - 会话ID
   * @returns {Promise<Object>} 操作结果
   */
  async clearChatHistory(sessionId) {
    return this.chatHistoryService.clearMessages(sessionId);
  }

  /**
   * 获取向量存储统计信息
   * @returns {Promise<Object>} 统计信息
   */
  async getVectorStats() {
    return this.vectorService.getStats();
  }

  /**
   * 测试 RAG 服务
   * @returns {Promise<Object>} 测试结果
   */
  async test() {
    try {
      const testQuestion = '推荐适合新手的航模';
      const result = await this.processQuery({
        question: testQuestion,
        sessionId: 'test_session'
      });
      
      return {
        success: true,
        testQuestion: testQuestion,
        answer: result.answer,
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

module.exports = OnlineRagService;
