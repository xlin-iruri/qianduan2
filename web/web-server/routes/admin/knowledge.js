const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const KnowledgeDocumentModel = require('../../models/KnowledgeDocumentModel');
const {
  calculateFileMd5,
  processDocument,
  deleteDocument,
  getDocumentStatus,
  getDocumentList
} = require('../../services/documentProcessorService');

// 配置文件上传
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/knowledge');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// 文件过滤器
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.txt', '.md', '.markdown', '.pdf', '.doc', '.docx', '.html', '.htm', '.json'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型。支持的类型: ' + allowedTypes.join(', ')));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024  // 50MB
  }
});

/**
 * @route POST /api/admin/knowledge/upload
 * @desc 上传知识库文档
 * @access Private (Admin)
 */
router.post('/upload', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        code: 400,
        message: '请选择要上传的文件'
      });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const fileSize = req.file.size;
    const fileExt = path.extname(originalName).toLowerCase().replace('.', '');

    // 计算文件 MD5
    const md5Hash = await calculateFileMd5(filePath);

    // 检查是否已存在（MD5 去重）
    const exists = await KnowledgeDocumentModel.existsByMd5(md5Hash);
    if (exists) {
      // 删除上传的文件
      await fs.unlink(filePath);
      
      return res.status(409).json({
        code: 409,
        message: '该文档已存在（MD5 重复）',
        data: { md5Hash }
      });
    }

    // 读取文件内容
    let content = '';
    try {
      content = await fs.readFile(filePath, 'utf-8');
    } catch (readError) {
      console.error('读取文件失败:', readError);
      content = ''; // 如果读取失败，设置为空字符串
    }

    // 创建文档记录
    const document = await KnowledgeDocumentModel.create({
      title: req.body.title || originalName,
      content: content,
      fileType: fileExt,
      filePath: filePath,
      fileSize: fileSize,
      md5Hash: md5Hash,
      status: 'pending',
      processProgress: 0,
      processMessage: '等待处理...',
      metadata: {
        originalName: originalName,
        uploadedBy: req.userId || 'admin'
      }
    });

    res.json({
      code: 200,
      message: '文档上传成功，正在处理中',
      data: {
        id: document._id,
        title: document.title,
        fileType: document.fileType,
        fileSize: document.fileSize,
        md5Hash: document.md5Hash,
        status: document.status,
        createdAt: document.createdAt
      }
    });
    
    setImmediate(() => {
      processDocument(document._id).catch(error => {
        console.error('文档处理失败:', error);
      });
    });

  } catch (error) {
    console.error('上传文档失败:', error);
    res.status(500).json({
      code: 500,
      message: '上传失败: ' + error.message
    });
  }
});

/**
 * @route GET /api/admin/knowledge/documents
 * @desc 获取所有知识库文档列表
 * @access Private (Admin)
 */
router.get('/documents', async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filters = {};
    if (status) {
      filters.status = status;
    }

    const documents = await getDocumentList(filters);
    
    // 分页
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedDocs = documents.slice(startIndex, endIndex);

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        list: paginatedDocs,
        pagination: {
          total: documents.length,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(documents.length / limit)
        }
      }
    });

  } catch (error) {
    console.error('获取文档列表失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取失败: ' + error.message
    });
  }
});

/**
 * @route GET /api/admin/knowledge/documents/:id/status
 * @desc 获取文档处理状态
 * @access Private (Admin)
 */
router.get('/documents/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const status = await getDocumentStatus(id);
    
    res.json({
      code: 200,
      message: '获取成功',
      data: status
    });

  } catch (error) {
    console.error('获取文档状态失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取失败: ' + error.message
    });
  }
});

/**
 * @route POST /api/admin/knowledge/documents/:id/reprocess
 * @desc 重新处理文档
 * @access Private (Admin)
 */
router.post('/documents/:id/reprocess', async (req, res) => {
  try {
    const { id } = req.params;
    
    const document = await KnowledgeDocumentModel.findById(id);
    if (!document) {
      return res.status(404).json({
        code: 404,
        message: '文档不存在'
      });
    }

    // 重置状态
    document.status = 'pending';
    document.processProgress = 0;
    document.processMessage = '等待重新处理...';
    document.chunkCount = 0;
    document.vectorCount = 0;
    await document.save();

    // 异步重新处理
    processDocument(document._id).catch(error => {
      console.error('文档重新处理失败:', error);
    });

    res.json({
      code: 200,
      message: '已开始重新处理',
      data: {
        id: document._id,
        status: document.status
      }
    });

  } catch (error) {
    console.error('重新处理文档失败:', error);
    res.status(500).json({
      code: 500,
      message: '重新处理失败: ' + error.message
    });
  }
});

/**
 * @route DELETE /api/admin/knowledge/documents/:id
 * @desc 删除知识库文档
 * @access Private (Admin)
 */
router.delete('/documents/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    await deleteDocument(id);

    res.json({
      code: 200,
      message: '删除成功'
    });

  } catch (error) {
    console.error('删除文档失败:', error);
    res.status(500).json({
      code: 500,
      message: '删除失败: ' + error.message
    });
  }
});

/**
 * @route GET /api/admin/knowledge/stats
 * @desc 获取知识库统计信息
 * @access Private (Admin)
 */
router.get('/stats', async (req, res) => {
  try {
    const totalDocs = await KnowledgeDocumentModel.countDocuments();
    const completedDocs = await KnowledgeDocumentModel.countDocuments({ status: 'completed' });
    const processingDocs = await KnowledgeDocumentModel.countDocuments({ status: 'processing' });
    const pendingDocs = await KnowledgeDocumentModel.countDocuments({ status: 'pending' });
    const failedDocs = await KnowledgeDocumentModel.countDocuments({ status: 'failed' });
    
    const VectorChunkModel = require('../../models/VectorChunkModel');
    const totalVectors = await VectorChunkModel.countDocuments();

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        documents: {
          total: totalDocs,
          completed: completedDocs,
          processing: processingDocs,
          pending: pendingDocs,
          failed: failedDocs
        },
        vectors: {
          total: totalVectors
        }
      }
    });

  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({
      code: 500,
      message: '获取失败: ' + error.message
    });
  }
});

module.exports = router;
