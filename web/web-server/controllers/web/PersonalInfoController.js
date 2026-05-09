// 个人信息控制器
const PersonalInfoService = require('../../services/web/PersonalInfoService');

class PersonalInfoController {
  // 获取个人信息
  async getPersonalInfo(req, res) {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: '用户ID不能为空' });
      }
      
      const personalInfo = await PersonalInfoService.getPersonalInfo(userId);
      return res.status(200).json({ 
        status: 200, 
        message: '获取个人信息成功', 
        data: personalInfo || {}
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 更新个人信息
  async updatePersonalInfo(req, res) {
    try {
      const { userId, personalInfo } = req.body;
      if (!userId || !personalInfo) {
        return res.status(400).json({ message: '用户ID和个人信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.updatePersonalInfo(userId, personalInfo);
      return res.status(200).json({ 
        status: 200, 
        message: '更新个人信息成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 更新头像
  async updateAvatar(req, res) {
    try {
      const { userId, avatarUrl } = req.body;
      if (!userId || !avatarUrl) {
        return res.status(400).json({ message: '用户ID和头像URL不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.updateAvatar(userId, avatarUrl);
      return res.status(200).json({ 
        status: 200, 
        message: '更新头像成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 添加地址
  async addAddress(req, res) {
    try {
      const { userId, address } = req.body;
      if (!userId || !address) {
        return res.status(400).json({ message: '用户ID和地址信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.addAddress(userId, address);
      return res.status(200).json({ 
        status: 200, 
        message: '添加地址成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 更新地址
  async updateAddress(req, res) {
    try {
      const { userId, addressId, address } = req.body;
      if (!userId || !addressId || !address) {
        return res.status(400).json({ message: '用户ID、地址ID和地址信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.updateAddress(userId, addressId, address);
      return res.status(200).json({ 
        status: 200, 
        message: '更新地址成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 删除地址
  async deleteAddress(req, res) {
    try {
      const { userId, addressId } = req.body;
      if (!userId || !addressId) {
        return res.status(400).json({ message: '用户ID和地址ID不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.deleteAddress(userId, addressId);
      return res.status(200).json({ 
        status: 200, 
        message: '删除地址成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 设置默认地址
  async setDefaultAddress(req, res) {
    try {
      const { userId, addressId } = req.body;
      if (!userId || !addressId) {
        return res.status(400).json({ message: '用户ID和地址ID不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.setDefaultAddress(userId, addressId);
      return res.status(200).json({ 
        status: 200, 
        message: '设置默认地址成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 添加浏览记录
  async addBrowseHistory(req, res) {
    try {
      const { userId, productData } = req.body;
      if (!userId || !productData || !productData.productId || !productData.productName) {
        return res.status(400).json({ message: '用户ID和商品信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.addBrowseHistory(userId, productData);
      return res.status(200).json({ 
        status: 200, 
        message: '添加浏览记录成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 清空浏览记录
  async clearBrowseHistory(req, res) {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: '用户ID不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.clearBrowseHistory(userId);
      return res.status(200).json({ 
        status: 200, 
        message: '清空浏览记录成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 添加到收藏
  async addFavorite(req, res) {
    try {
      const { userId, productData } = req.body;
      if (!userId || !productData || !productData.productId || !productData.productName) {
        return res.status(400).json({ message: '用户ID和商品信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.addFavorite(userId, productData);
      return res.status(200).json({ 
        status: 200, 
        message: '添加收藏成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 取消收藏
  async removeFavorite(req, res) {
    try {
      const { userId, productId } = req.body;
      if (!userId || !productId) {
        return res.status(400).json({ message: '用户ID和商品ID不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.removeFavorite(userId, productId);
      return res.status(200).json({ 
        status: 200, 
        message: '取消收藏成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 添加订单到历史记录
  async addOrderHistory(req, res) {
    try {
      const { userId, orderData } = req.body;
      if (!userId || !orderData || !orderData.orderId || !orderData.products || !orderData.totalAmount) {
        return res.status(400).json({ message: '用户ID和订单信息不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.addOrderHistory(userId, orderData);
      return res.status(200).json({ 
        status: 200, 
        message: '添加订单记录成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }

  // 更新订单状态
  async updateOrderStatus(req, res) {
    try {
      const { userId, orderId, status } = req.body;
      if (!userId || !orderId || !status) {
        return res.status(400).json({ message: '用户ID、订单ID和状态不能为空' });
      }
      
      const updatedInfo = await PersonalInfoService.updateOrderStatus(userId, orderId, status);
      return res.status(200).json({ 
        status: 200, 
        message: '更新订单状态成功', 
        data: updatedInfo 
      });
    } catch (error) {
      return res.status(500).json({ 
        status: 500, 
        message: error.message 
      });
    }
  }
}

module.exports = new PersonalInfoController();