const fs = require('fs');
const path = require('path');
const { MongoClient, ObjectId } = require('mongodb');

const EXPORT_DIR = path.resolve(__dirname, '../../sql/database-export');
const MONGO_URL = 'mongodb://127.0.0.1:27017';
const DB_NAME = 'airModel';

const FILE_TO_COLLECTION = {
  'users.json': 'users',
  'products.json': 'products',
  'carts.json': 'carts',
  'orders.json': 'orders',
  'reviews.json': 'reviews',
  'favorites.json': 'favorites',
  'browse_histories.json': 'browsehistories',
  'personal_infos.json': 'personal_info',
};

function reviveOids(value) {
  if (Array.isArray(value)) return value.map(reviveOids);
  if (value && typeof value === 'object') {
    if (value.$oid && Object.keys(value).length === 1) return new ObjectId(value.$oid);
    if (value.$date && Object.keys(value).length === 1) return new Date(value.$date);
    const out = {};
    for (const k of Object.keys(value)) out[k] = reviveOids(value[k]);
    return out;
  }
  if (typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value)) {
    return new ObjectId(value);
  }
  return value;
}

(async () => {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);

  for (const [file, coll] of Object.entries(FILE_TO_COLLECTION)) {
    const fp = path.join(EXPORT_DIR, file);
    if (!fs.existsSync(fp)) {
      console.log(`skip ${file}: not found`);
      continue;
    }
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const docs = (Array.isArray(raw) ? raw : [raw]).map(reviveOids);
    if (docs.length === 0) {
      console.log(`skip ${file}: empty`);
      continue;
    }
    await db.collection(coll).deleteMany({});
    const result = await db.collection(coll).insertMany(docs, { ordered: false });
    console.log(`imported ${file} -> ${coll}: ${result.insertedCount} docs`);
  }

  await client.close();
  console.log('done');
})().catch((e) => {
  console.error('import failed:', e);
  process.exit(1);
});
