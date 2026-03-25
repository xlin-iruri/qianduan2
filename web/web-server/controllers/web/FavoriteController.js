// 收藏控制器
const FavoriteService = require('../../services/web/FavoriteService');
const JWT = require('../../util/JWT');

const FavoriteController = {
  // 添加收藏
  addFavorite: async (req, res) => {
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
      
      await FavoriteService.addFavorite({
        userId: payload._id,
        productId
      });
      
      res.send({ ActionType: 'OK', message: '收藏成功' });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  },
  
  // 取消收藏
  removeFavorite: async (req, res) => {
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
      
      await FavoriteService.removeFavorite({
        userId: payload._id,
        productId
      });
      
      res.send({ ActionType: 'OK', message: '取消收藏成功' });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  },
  
  // 获取用户收藏列表
  getFavorites: async (req, res) => {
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
      const result = await FavoriteService.getFavorites({
        userId: payload._id,
        page: Number(page),
        pageSize: Number(pageSize)
      });
      
      res.send({ ActionType: 'OK', data: result });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  },
  
  // 检查商品是否已被收藏
  checkFavorite: async (req, res) => {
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
      
      const { productId } = req.query;
      if (!productId) {
        res.status(400).send({ ActionType: 'ERROR', error: '缺少商品ID' });
        return;
      }
      
      const isFavorite = await FavoriteService.checkFavorite({
        userId: payload._id,
        productId
      });
      
      res.send({ ActionType: 'OK', data: { isFavorite } });
    } catch (error) {
      res.status(500).send({ ActionType: 'ERROR', error: error.message });
    }
  }
};

module.exports = FavoriteController;
