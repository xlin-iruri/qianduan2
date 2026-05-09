// 个人信息服务
const PersonalInfoModel = require('../../models/PersonalInfoModel');

class PersonalInfoService {
  // 获取用户个人信息
  async getPersonalInfo(userId) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      return personalInfo || null;
    } catch (error) {
      throw new Error('获取个人信息失败');
    }
  }

  // 创建或更新个人信息
  async updatePersonalInfo(userId, updateData) {
    try {
      // 查找用户是否已有个人信息
      const existingInfo = await PersonalInfoModel.findOne({ userId });
      
      if (existingInfo) {
        // 更新现有信息
        const updatedInfo = await PersonalInfoModel.findOneAndUpdate(
          { userId },
          { $set: updateData },
          { new: true }
        );
        return updatedInfo;
      } else {
        // 创建新信息
        const newInfo = new PersonalInfoModel({
          userId,
          ...updateData
        });
        await newInfo.save();
        return newInfo;
      }
    } catch (error) {
      throw new Error('更新个人信息失败');
    }
  }

  // 更新头像
  async updateAvatar(userId, avatarUrl) {
    try {
      const updatedInfo = await this.updatePersonalInfo(userId, { avatar: avatarUrl });
      return updatedInfo;
    } catch (error) {
      throw new Error('更新头像失败');
    }
  }

  // 添加地址
  async addAddress(userId, addressData) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        // 如果是默认地址，将其他地址设为非默认
        if (addressData.isDefault) {
          personalInfo.addresses.forEach(addr => {
            addr.isDefault = false;
          });
        }
        
        personalInfo.addresses.push(addressData);
        await personalInfo.save();
        return personalInfo;
      } else {
        // 创建新的个人信息并添加地址
        const newInfo = new PersonalInfoModel({
          userId,
          addresses: [addressData]
        });
        await newInfo.save();
        return newInfo;
      }
    } catch (error) {
      throw new Error('添加地址失败');
    }
  }

  // 更新地址
  async updateAddress(userId, addressId, addressData) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        const addressIndex = personalInfo.addresses.findIndex(addr => addr._id.toString() === addressId);
        
        if (addressIndex !== -1) {
          // 如果是默认地址，将其他地址设为非默认
          if (addressData.isDefault) {
            personalInfo.addresses.forEach(addr => {
              addr.isDefault = false;
            });
          }
          
          // 更新地址
          personalInfo.addresses[addressIndex] = { ...personalInfo.addresses[addressIndex], ...addressData };
          await personalInfo.save();
          return personalInfo;
        } else {
          throw new Error('地址不存在');
        }
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('更新地址失败');
    }
  }

  // 删除地址
  async deleteAddress(userId, addressId) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        personalInfo.addresses = personalInfo.addresses.filter(addr => addr._id.toString() !== addressId);
        await personalInfo.save();
        return personalInfo;
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('删除地址失败');
    }
  }

  // 设置默认地址
  async setDefaultAddress(userId, addressId) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        personalInfo.addresses.forEach(addr => {
          addr.isDefault = addr._id.toString() === addressId;
        });
        await personalInfo.save();
        return personalInfo;
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('设置默认地址失败');
    }
  }

  // 添加浏览记录
  async addBrowseHistory(userId, productData) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        // 检查是否已经存在该商品的浏览记录
        const existingIndex = personalInfo.browseHistory.findIndex(
          item => item.productId.toString() === productData.productId.toString()
        );
        
        if (existingIndex !== -1) {
          // 如果存在，更新浏览时间并移到最前面
          personalInfo.browseHistory.splice(existingIndex, 1);
        } else if (personalInfo.browseHistory.length >= 20) {
          // 限制浏览记录数量为20条，超过则删除最旧的
          personalInfo.browseHistory.pop();
        }
        
        // 添加到浏览记录开头
        personalInfo.browseHistory.unshift({
          productId: productData.productId,
          productName: productData.productName,
          productImage: productData.productImage,
          productPrice: productData.productPrice,
          viewedAt: new Date()
        });
        
        await personalInfo.save();
        return personalInfo;
      } else {
        // 创建新的个人信息并添加浏览记录
        const newInfo = new PersonalInfoModel({
          userId,
          browseHistory: [{
            productId: productData.productId,
            productName: productData.productName,
            productImage: productData.productImage,
            productPrice: productData.productPrice,
            viewedAt: new Date()
          }]
        });
        await newInfo.save();
        return newInfo;
      }
    } catch (error) {
      throw new Error('添加浏览记录失败');
    }
  }

  // 清空浏览记录
  async clearBrowseHistory(userId) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        personalInfo.browseHistory = [];
        await personalInfo.save();
        return personalInfo;
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('清空浏览记录失败');
    }
  }

  // 添加到收藏
  async addFavorite(userId, productData) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        // 检查是否已经收藏
        const existingIndex = personalInfo.favorites.findIndex(
          item => item.productId.toString() === productData.productId.toString()
        );
        
        if (existingIndex === -1) {
          personalInfo.favorites.push({
            productId: productData.productId,
            productName: productData.productName,
            productImage: productData.productImage,
            productPrice: productData.productPrice,
            favoritedAt: new Date()
          });
          await personalInfo.save();
        }
        
        return personalInfo;
      } else {
        // 创建新的个人信息并添加收藏
        const newInfo = new PersonalInfoModel({
          userId,
          favorites: [{
            productId: productData.productId,
            productName: productData.productName,
            productImage: productData.productImage,
            productPrice: productData.productPrice,
            favoritedAt: new Date()
          }]
        });
        await newInfo.save();
        return newInfo;
      }
    } catch (error) {
      throw new Error('添加收藏失败');
    }
  }

  // 取消收藏
  async removeFavorite(userId, productId) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        personalInfo.favorites = personalInfo.favorites.filter(
          item => item.productId.toString() !== productId.toString()
        );
        await personalInfo.save();
        return personalInfo;
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('取消收藏失败');
    }
  }

  // 添加订单到历史记录
  async addOrderHistory(userId, orderData) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        personalInfo.orderHistory.unshift({
          orderId: orderData.orderId,
          products: orderData.products,
          totalAmount: orderData.totalAmount,
          orderStatus: orderData.orderStatus || 1,
          createdAt: new Date()
        });
        
        await personalInfo.save();
        return personalInfo;
      } else {
        // 创建新的个人信息并添加订单记录
        const newInfo = new PersonalInfoModel({
          userId,
          orderHistory: [{
            orderId: orderData.orderId,
            products: orderData.products,
            totalAmount: orderData.totalAmount,
            orderStatus: orderData.orderStatus || 1,
            createdAt: new Date()
          }]
        });
        await newInfo.save();
        return newInfo;
      }
    } catch (error) {
      throw new Error('添加订单记录失败');
    }
  }

  // 更新订单状态
  async updateOrderStatus(userId, orderId, status) {
    try {
      const personalInfo = await PersonalInfoModel.findOne({ userId });
      
      if (personalInfo) {
        const orderIndex = personalInfo.orderHistory.findIndex(
          order => order.orderId === orderId
        );
        
        if (orderIndex !== -1) {
          personalInfo.orderHistory[orderIndex].orderStatus = status;
          await personalInfo.save();
          return personalInfo;
        } else {
          throw new Error('订单不存在');
        }
      } else {
        throw new Error('个人信息不存在');
      }
    } catch (error) {
      throw new Error('更新订单状态失败');
    }
  }
}

module.exports = new PersonalInfoService();