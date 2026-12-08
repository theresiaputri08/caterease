const Database = require('better-sqlite3')
const path = require('path')

const dbPath = process.env.VERCEL
  ? path.join('/tmp', 'caterease.db')
  : path.join(__dirname, 'caterease.db')

const db = new Database(dbPath)

db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    phone TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

const columns = db.prepare(
  'PRAGMA table_info(users)'
).all()

if (!columns.some(column => column.name === 'phone')) {
  db.exec(
    "ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''"
  )
}

console.log('Database Caterease berhasil terhubung!')

module.exports = db