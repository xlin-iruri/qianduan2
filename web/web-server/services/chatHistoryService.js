const fs = require('fs');
const path = require('path');

/**
 * 聊天历史服务
 * 负责管理聊天记录的存储和检索
 */
class ChatHistoryService {
  constructor() {
    this.historyDir = path.join(__dirname, '../data/chat_history');
    this.ensureHistoryDir();
  }

  /**
   * 确保历史记录目录存在
   */
  ensureHistoryDir() {
    if (!fs.existsSync(this.historyDir)) {
      fs.mkdirSync(this.historyDir, { recursive: true });
    }
  }

  /**
   * 生成聊天历史文件路径
   * @param {string} sessionId - 会话ID
   * @returns {string} 文件路径
   */
  getHistoryFilePath(sessionId) {
    return path.join(this.historyDir, `${sessionId}.json`);
  }

  /**
   * 添加消息到历史记录
   * @param {string} sessionId - 会话ID
   * @param {string} role - 角色 (user/assistant)
   * @param {string} content - 内容
   * @returns {Promise<Object>} 操作结果
   */
  async addMessage(sessionId, role, content) {
    try {
      const filePath = this.getHistoryFilePath(sessionId);
      
      let history = [];
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath, 'utf8');
        history = JSON.parse(data);
      }
      
      const message = {
        role: role,
        content: content,
        timestamp: new Date().toISOString()
      };
      
      history.push(message);
      
      // 限制历史记录长度（最多100条）
      if (history.length > 100) {
        history = history.slice(-100);
      }
      
      fs.writeFileSync(filePath, JSON.stringify(history, null, 2));
      
      return {
        success: true,
        message: '消息添加成功',
        history: history
      };
    } catch (error) {
      console.error('添加消息失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 获取聊天历史
   * @param {string} sessionId - 会话ID
   * @param {number} limit - 限制数量
   * @returns {Promise<Array>} 聊天历史
   */
  async getMessages(sessionId, limit = 50) {
    try {
      const filePath = this.getHistoryFilePath(sessionId);
      
      if (!fs.existsSync(filePath)) {
        return [];
      }
      
      const data = fs.readFileSync(filePath, 'utf8');
      const history = JSON.parse(data);
      
      if (limit > 0) {
        return history.slice(-limit);
      }
      
      return history;
    } catch (error) {
      console.error('获取历史记录失败:', error.message);
      return [];
    }
  }

  /**
   * 清空聊天历史
   * @param {string} sessionId - 会话ID
   * @returns {Promise<Object>} 操作结果
   */
  async clearMessages(sessionId) {
    try {
      const filePath = this.getHistoryFilePath(sessionId);
      
      if (fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, JSON.stringify([]));
      }
      
      return {
        success: true,
        message: '历史记录已清空'
      };
    } catch (error) {
      console.error('清空历史记录失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 删除聊天历史
   * @param {string} sessionId - 会话ID
   * @returns {Promise<Object>} 操作结果
   */
  async deleteHistory(sessionId) {
    try {
      const filePath = this.getHistoryFilePath(sessionId);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      return {
        success: true,
        message: '历史记录已删除'
      };
    } catch (error) {
      console.error('删除历史记录失败:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * 列出所有会话
   * @returns {Promise<Array>} 会话列表
   */
  async listSessions() {
    try {
      const files = fs.readdirSync(this.historyDir);
      
      const sessions = files
        .filter(file => file.endsWith('.json'))
        .map(file => ({
          sessionId: file.replace('.json', ''),
          filePath: path.join(this.historyDir, file)
        }));
      
      return sessions;
    } catch (error) {
      console.error('列出会话失败:', error.message);
      return [];
    }
  }
}

module.exports = ChatHistoryService;
