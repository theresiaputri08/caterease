const Database = require('better-sqlite3')
const path = require('path')

const dbPath = process.env.VERCEL
  ? path.join('/tmp', 'caterease.db')
  : path.join(__dirname, 'caterease.db')

const db = new Database(dbPath)

// Mengaktifkan foreign key
db.pragma('foreign_keys = ON')

// Membuat tabel users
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

// Menambahkan kolom phone untuk database lama
const columns = db.prepare(
  'PRAGMA table_info(users)'
).all()

if (!columns.some(column => column.name === 'phone')) {
  db.exec(
    "ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''"
  )
}

// Membuat tabel orders
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_code TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    package_name TEXT NOT NULL,
    price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    total INTEGER NOT NULL,
    event_date TEXT NOT NULL,
    address TEXT NOT NULL,
    notes TEXT,
    status TEXT DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
      REFERENCES users(id)
      ON DELETE CASCADE
  )
`)

console.log('Database Caterease berhasil terhubung!')

module.exports = db