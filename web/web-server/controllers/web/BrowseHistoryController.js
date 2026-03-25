// 浏览记录控制器
const BrowseHistoryService = require('../../services/web/BrowseHistoryService');
const JWT = require('../../util/JWT');

const BrowseHistoryController = {
  // 添加浏览记录
  addBrowseHistory: async (req, res) => {
    try {
      // 从token中获取用户ID
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).send({ ActionType: 'ERROR', error: '未授权' });
        return;
      }
      
      const payload = JWT.verify(token);
      if (!payload) {
        res.status(401).send({ ActionType: 'ERROR', error: 'token过期' });
        return;
      }
      
      const { productId } = req.body;
      if (!productId) {
        res.status(400).send({ ActionType: 'ERROR', error: '缺少商品ID' });
        return;
      }
      
      await BrowseHistoryService.addBrowseHistory({
        userId: payload._id,
        productId
      });
      
      res.send({ ActionType: 'OK', message: '浏览记录添加成功' });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  },
  
  // 获取用户浏览记录
  getBrowseHistory: async (req, res) => {
    try {
      // 从token中获取用户ID
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).send({ ActionType: 'ERROR', error: '未授权' });
        return;
      }
      
      const payload = JWT.verify(token);
      if (!payload) {
        res.status(401).send({ ActionType: 'ERROR', error: 'token过期' });
        return;
      }
      
      const { page, pageSize } = req.query;
      const result = await BrowseHistoryService.getBrowseHistory({
        userId: payload._id,
        page: Number(page),
        pageSize: Number(pageSize)
      });
      
      res.send({ ActionType: 'OK', data: result });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  },
  
  // 清空用户浏览记录
  clearBrowseHistory: async (req, res) => {
    try {
      // 从token中获取用户ID
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) {
        res.status(401).send({ ActionType: 'ERROR', error: '未授权' });
        return;
      }
      
      const payload = JWT.verify(token);
      if (!payload) {
        res.status(401).send({ ActionType: 'ERROR', error: 'token过期' });
        return;
      }
      
      await BrowseHistoryService.clearBrowseHistory({
        userId: payload._id
      });
      
      res.send({ ActionType: 'OK', message: '浏览记录清空成功' });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  }
};

module.exports = BrowseHistoryController;
