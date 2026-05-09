const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

const DB_URI = 'mongodb://127.0.0.1:27017/airModel';
const EXPORT_DIR = path.join(__dirname, 'database-export');

const collections = [
  'users',
  'products',
  'orders',
  'carts',
  'reviews',
  'favorites',
  'browse_histories',
  'personal_infos'
];

async function exportCollection(collectionName) {
  try {
    const data = await mongoose.connection.db.collection(collectionName).find({}).toArray();
    const filePath = path.join(EXPORT_DIR, `${collectionName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`✓ 导出 ${collectionName}: ${data.length} 条记录`);
    return data.length;
  } catch (error) {
    console.error(`✗ 导出 ${collectionName} 失败:`, error.message);
    return 0;
  }
}

async function main() {
  try {
    console.log('正在连接 MongoDB...');
    await mongoose.connect(DB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✓ MongoDB 连接成功');

    if (!fs.existsSync(EXPORT_DIR)) {
      fs.mkdirSync(EXPORT_DIR, { recursive: true });
      console.log(`✓ 创建导出目录: ${EXPORT_DIR}`);
    }

    console.log('\n开始导出数据...\n');
    let totalRecords = 0;

    for (const collection of collections) {
      const count = await exportCollection(collection);
      totalRecords += count;
    }

    console.log(`\n导出完成！总计 ${totalRecords} 条记录`);
    console.log(`导出目录: ${EXPORT_DIR}`);

  } catch (error) {
    console.error('导出失败:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n数据库连接已关闭');
  }
}

main();