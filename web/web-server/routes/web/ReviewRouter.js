const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { addReview, getReviewList, getReviewStats, checkReviewed, getUserReviews, getUnreviewedProducts, uploadReviewImage } = require('../../controllers/web/ReviewController');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/reviewuploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只支持上传图片文件'));
    }
  }
});

router.post('/webapi/review/add', addReview);
router.get('/webapi/review/list', getReviewList);
router.get('/webapi/review/stats', getReviewStats);
router.get('/webapi/review/check', checkReviewed);
router.get('/webapi/review/user', getUserReviews);
router.get('/webapi/review/unreviewed', getUnreviewedProducts);
router.post('/webapi/review/upload', upload.single('file'), uploadReviewImage);

module.exports = router;
