// 个人中心相关路由
const express = require('express');
const router = express.Router();

const PersonalInfoController = require('../../controllers/web/PersonalInfoController');

// 个人信息相关路由
router.post('/getPersonalInfo', PersonalInfoController.getPersonalInfo);
router.post('/updatePersonalInfo', PersonalInfoController.updatePersonalInfo);
router.post('/updateAvatar', PersonalInfoController.updateAvatar);

// 地址相关路由
router.post('/addAddress', PersonalInfoController.addAddress);
router.post('/updateAddress', PersonalInfoController.updateAddress);
router.post('/deleteAddress', PersonalInfoController.deleteAddress);
router.post('/setDefaultAddress', PersonalInfoController.setDefaultAddress);

// 浏览记录相关路由
router.post('/addBrowseHistory', PersonalInfoController.addBrowseHistory);
router.post('/clearBrowseHistory', PersonalInfoController.clearBrowseHistory);

// 收藏相关路由
router.post('/addFavorite', PersonalInfoController.addFavorite);
router.post('/removeFavorite', PersonalInfoController.removeFavorite);

// 订单历史相关路由
router.post('/addOrderHistory', PersonalInfoController.addOrderHistory);
router.post('/updateOrderStatus', PersonalInfoController.updateOrderStatus);

module.exports = router;