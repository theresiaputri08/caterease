
const Database = require('better-sqlite3')
const path = require('path')

// Vercel menggunakan penyimpanan sementara /tmp
// Local menggunakan folder database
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
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

console.log('Database Caterease berhasil terhubung!')

module.exports = db
