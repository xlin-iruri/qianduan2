const express = require('express');
const router = express.Router();
const ragService = require('../services/ragService');
const OnlineRagService = require('../services/onlineRagService');
const UnifiedRagService = require('../services/unifiedRagService');
const { authMiddleware } = require('../middleware/authMiddleware');
const BrowseHistoryModel = require('../models/BrowseHistoryModel');
const OrderModel = require('../models/OrderModel');

// 初始化在线 RAG 服务
const onlineRagService = new OnlineRagService();

// 初始化统一 RAG 服务（整合离线和在线流程）
const unifiedRagService = new UnifiedRagService({
  offlineMode: true,
  onlineMode: true
});

/**
 * @route POST /api/rag/search
 * @desc 语义搜索商品
 * @access Public
 */
router.post('/search', async (req, res) => {
  try {
    const { query, limit = 5 } = req.body;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '搜索关键词不能为空'
      });
    }
    
    const results = await ragService.semanticSearch(query, parseInt(limit));
    
    res.json({
      code: 200,
      message: '搜索成功',
      data: {
        query,
        results,
        total: results.length
      }
    });
  } catch (error) {
    console.error('语义搜索接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '搜索失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/chat
 * @desc 智能客服对话
 * @access Public
 */
router.post('/chat', async (req, res) => {
  try {
    const { question, history = '' } = req.body;
    
    if (!question || question.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '问题不能为空'
      });
    }
    
    const result = await ragService.customerServiceChat(question, history);
    
    res.json({
      code: 200,
      message: '对话成功',
      data: result
    });
  } catch (error) {
    console.error('客服对话接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '对话失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/online-chat
 * @desc 在线 RAG 对话（带历史记录）
 * @access Public
 */
router.post('/online-chat', async (req, res) => {
  try {
    const { question, sessionId, chatHistory = '' } = req.body;
    
    if (!question || question.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '问题不能为空'
      });
    }
    
    const result = await onlineRagService.processQuery({
      question: question,
      sessionId: sessionId,
      chatHistory: chatHistory
    });
    
    res.json({
      code: 200,
      message: '对话成功',
      data: result
    });
  } catch (error) {
    console.error('在线对话接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '对话失败',
      error: error.message
    });
  }
});

/**
 * @route GET /api/rag/chat-history/:sessionId
 * @desc 获取聊天历史
 * @access Public
 */
router.get('/chat-history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50 } = req.query;
    
    const history = await onlineRagService.getChatHistory(sessionId, parseInt(limit));
    
    res.json({
      code: 200,
      message: '获取历史记录成功',
      data: {
        sessionId,
        history,
        total: history.length
      }
    });
  } catch (error) {
    console.error('获取聊天历史错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取历史记录失败',
      error: error.message
    });
  }
});

/**
 * @route DELETE /api/rag/chat-history/:sessionId
 * @desc 清空聊天历史
 * @access Public
 */
router.delete('/chat-history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const result = await onlineRagService.clearChatHistory(sessionId);
    
    res.json({
      code: 200,
      message: '清空历史记录成功',
      data: result
    });
  } catch (error) {
    console.error('清空聊天历史错误:', error);
    res.status(500).json({
      code: 500,
      message: '清空历史记录失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/add-document
 * @desc 向向量存储添加文档
 * @access Public
 */
router.post('/add-document', async (req, res) => {
  try {
    const { document, metadata = {} } = req.body;
    
    if (!document || document.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '文档内容不能为空'
      });
    }
    
    const result = await onlineRagService.addDocument(document, metadata);
    
    res.json({
      code: 200,
      message: '添加文档成功',
      data: result
    });
  } catch (error) {
    console.error('添加文档错误:', error);
    res.status(500).json({
      code: 500,
      message: '添加文档失败',
      error: error.message
    });
  }
});

/**
 * @route GET /api/rag/stats
 * @desc 获取 RAG 服务统计信息
 * @access Public
 */
router.get('/stats', async (req, res) => {
  try {
    const vectorStats = await onlineRagService.getVectorStats();
    
    res.json({
      code: 200,
      message: '获取统计信息成功',
      data: {
        vectorStats: vectorStats
      }
    });
  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取统计信息失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/recommendations
 * @desc 获取个性化推荐
 * @access Private
 */
router.post('/recommendations', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const { limit = 5 } = req.body;
    
    // 获取用户浏览历史
    const browseHistories = await BrowseHistoryModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('productId', 'name');
    
    const browseHistory = browseHistories
      .map(h => h.productId?.name)
      .filter(Boolean);
    
    // 获取用户购买历史
    const orders = await OrderModel.find({ 
      userId, 
      status: { $in: ['completed', 'shipped', 'delivered'] }
    }).populate('items.productId', 'name');
    
    const purchaseHistory = [];
    orders.forEach(order => {
      order.items.forEach(item => {
        if (item.productId?.name) {
          purchaseHistory.push(item.productId.name);
        }
      });
    });
    
    const recommendations = await ragService.getPersonalizedRecommendations(
      browseHistory,
      purchaseHistory,
      parseInt(limit)
    );
    
    res.json({
      code: 200,
      message: '获取推荐成功',
      data: {
        recommendations,
        basedOn: {
          browseCount: browseHistory.length,
          purchaseCount: purchaseHistory.length
        }
      }
    });
  } catch (error) {
    console.error('个性化推荐接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取推荐失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/conversational-recommend
 * @desc 对话式商品推荐
 * @access Public
 */
router.post('/conversational-recommend', async (req, res) => {
  try {
    const { preference, budget } = req.body;
    
    if (!preference || preference.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '请描述您的需求'
      });
    }
    
    const result = await ragService.conversationalRecommendation(preference, budget);
    
    res.json({
      code: 200,
      message: '推荐成功',
      data: result
    });
  } catch (error) {
    console.error('对话式推荐接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '推荐失败',
      error: error.message
    });
  }
});

/**
 * @route GET /api/rag/status
 * @desc 检查 RAG 服务状态
 * @access Public
 */
router.get('/status', async (req, res) => {
  res.json({
    code: 200,
    message: 'RAG 服务运行中',
    data: {
      status: 'active',
      features: ['semantic_search', 'customer_service', 'recommendations', 'conversational_recommend', 'online_chat', 'unified_rag']
    }
  });
});

/**
 * @route POST /api/rag/unified/query
 * @desc 统一 RAG 查询接口（自动选择离线或在线模式）
 * @access Public
 */
router.post('/unified/query', async (req, res) => {
  try {
    const { question, sessionId } = req.body;
    
    if (!question || question.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '问题不能为空'
      });
    }
    
    const result = await unifiedRagService.query({
      question: question,
      sessionId: sessionId
    });
    
    res.json({
      code: 200,
      message: '查询成功',
      data: result
    });
  } catch (error) {
    console.error('统一查询接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '查询失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/unified/offline
 * @desc 离线 RAG 查询（不使用历史记录）
 * @access Public
 */
router.post('/unified/offline', async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question || question.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '问题不能为空'
      });
    }
    
    const result = await unifiedRagService.offlineQuery(question);
    
    res.json({
      code: 200,
      message: '离线查询成功',
      data: result
    });
  } catch (error) {
    console.error('离线查询接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '查询失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/unified/online
 * @desc 在线 RAG 查询（使用历史记录）
 * @access Public
 */
router.post('/unified/online', async (req, res) => {
  try {
    const { question, sessionId } = req.body;
    
    if (!question || question.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '问题不能为空'
      });
    }
    
    if (!sessionId || sessionId.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '会话ID不能为空'
      });
    }
    
    const result = await unifiedRagService.onlineQuery({
      question: question,
      sessionId: sessionId
    });
    
    res.json({
      code: 200,
      message: '在线查询成功',
      data: result
    });
  } catch (error) {
    console.error('在线查询接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '查询失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/unified/add-document
 * @desc 向统一 RAG 服务添加文档
 * @access Public
 */
router.post('/unified/add-document', async (req, res) => {
  try {
    const { document, metadata = {} } = req.body;
    
    if (!document || document.trim() === '') {
      return res.status(400).json({
        code: 400,
        message: '文档内容不能为空'
      });
    }
    
    const result = await unifiedRagService.addDocument(document, metadata);
    
    res.json({
      code: 200,
      message: '添加文档成功',
      data: result
    });
  } catch (error) {
    console.error('添加文档错误:', error);
    res.status(500).json({
      code: 500,
      message: '添加文档失败',
      error: error.message
    });
  }
});

/**
 * @route GET /api/rag/unified/chat-history/:sessionId
 * @desc 获取统一 RAG 服务的聊天历史
 * @access Public
 */
router.get('/unified/chat-history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { limit = 50 } = req.query;
    
    const history = await unifiedRagService.getChatHistory(sessionId, parseInt(limit));
    
    res.json({
      code: 200,
      message: '获取历史记录成功',
      data: {
        sessionId,
        history,
        total: history.length
      }
    });
  } catch (error) {
    console.error('获取聊天历史错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取历史记录失败',
      error: error.message
    });
  }
});

/**
 * @route DELETE /api/rag/unified/chat-history/:sessionId
 * @desc 清空统一 RAG 服务的聊天历史
 * @access Public
 */
router.delete('/unified/chat-history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const result = await unifiedRagService.clearChatHistory(sessionId);
    
    res.json({
      code: 200,
      message: '清空历史记录成功',
      data: result
    });
  } catch (error) {
    console.error('清空聊天历史错误:', error);
    res.status(500).json({
      code: 500,
      message: '清空历史记录失败',
      error: error.message
    });
  }
});

/**
 * @route GET /api/rag/unified/stats
 * @desc 获取统一 RAG 服务统计信息
 * @access Public
 */
router.get('/unified/stats', async (req, res) => {
  try {
    const vectorStats = await unifiedRagService.getVectorStats();
    
    res.json({
      code: 200,
      message: '获取统计信息成功',
      data: {
        vectorStats: vectorStats,
        serviceInfo: {
          offlineMode: true,
          onlineMode: true,
          framework: 'LangChain'
        }
      }
    });
  } catch (error) {
    console.error('获取统计信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '获取统计信息失败',
      error: error.message
    });
  }
});

/**
 * @route POST /api/rag/unified/test
 * @desc 测试统一 RAG 服务
 * @access Public
 */
router.post('/unified/test', async (req, res) => {
  try {
    const result = await unifiedRagService.test();
    
    res.json({
      code: 200,
      message: '测试成功',
      data: result
    });
  } catch (error) {
    console.error('测试接口错误:', error);
    res.status(500).json({
      code: 500,
      message: '测试失败',
      error: error.message
    });
  }
});

module.exports = router;
