require('dotenv').config();
const fs = require('fs'), { Pool } = require('pg');
const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
});
db.query(fs.readFileSync(__dirname + '/schema.sql', 'utf8'))
  .then(() => console.log('Skema berhasil dibuat.'))
  .catch(e => { console.error('Gagal:', e.message); process.exitCode = 1; })
  .finally(() => db.end());