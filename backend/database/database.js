
const { createClient } = require('@libsql/client')
require('dotenv').config()

const db = createClient({
  url: process.env.TURSO_DATABASE_URL || process.env.CATEREASE_VERCEL_TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN || process.env.CATEREASE_VERCEL_TURSO_AUTH_TOKEN
})

let initialized = false
let initPromise = null

async function initDb() {
  if (initialized) return

  if (!initPromise) {
    initPromise = (async () => {
      await db.execute('PRAGMA foreign_keys = ON')

      await db.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password TEXT NOT NULL,
          phone TEXT DEFAULT '',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)

      await db.execute(`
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

      initialized = true
      console.log('Turso database connected successfully!')
    })()
  }

  try {
    await initPromise
  } catch (error) {
    initPromise = null
    throw error
  }
}

module.exports = db
module.exports.initDb = initDb
