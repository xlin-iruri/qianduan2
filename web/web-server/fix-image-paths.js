const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const PUBLIC = path.resolve(__dirname, 'public');
const UPLOAD_DIRS = ['productuploads', 'avataruploads', 'reviewuploads'];
const MONGO_URL = 'mongodb://127.0.0.1:27017';
const DB_NAME = 'airModel';
const COLLECTIONS = ['users', 'products', 'carts', 'orders', 'reviews', 'favorites', 'browsehistories', 'personal_info'];

const hashToFile = {};
for (const dir of UPLOAD_DIRS) {
  const full = path.join(PUBLIC, dir);
  if (!fs.existsSync(full)) continue;
  for (const f of fs.readdirSync(full)) {
    const base = f.replace(/\.[^.]+$/, '');
    hashToFile[`/${dir}/${base}`] = `/${dir}/${f}`;
  }
}
console.log(`indexed ${Object.keys(hashToFile).length} files`);

let fixCount = 0;
function fixValue(v) {
  if (typeof v === 'string') {
    if (v.startsWith('/') && hashToFile[v]) {
      fixCount++;
      return hashToFile[v];
    }
    return v;
  }
  if (Array.isArray(v)) return v.map(fixValue);
  if (v && typeof v === 'object' && v.constructor === Object) {
    const out = {};
    for (const k of Object.keys(v)) out[k] = fixValue(v[k]);
    return out;
  }
  return v;
}

(async () => {
  const client = new MongoClient(MONGO_URL);
  await client.connect();
  const db = client.db(DB_NAME);
  for (const coll of COLLECTIONS) {
    const docs = await db.collection(coll).find({}).toArray();
    for (const d of docs) {
      const before = fixCount;
      const fixed = fixValue(d);
      if (fixCount > before) {
        await db.collection(coll).replaceOne({ _id: d._id }, fixed);
      }
    }
    console.log(`${coll}: scanned ${docs.length} docs`);
  }
  console.log(`fixed ${fixCount} field(s)`);
  await client.close();
})().catch(e => { console.error(e); process.exit(1); });
