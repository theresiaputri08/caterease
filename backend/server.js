
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
require('dotenv').config()

const db = require('./database/database')
const authRoutes = require('./routes/auth')
const orderRoutes = require('./routes/orders')

const app = express()

app.use(helmet())

const allowedOrigins = [
  'http://localhost:5173',
  'https://caterease-delta.vercel.app'
]

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  }
}))

app.use(express.json())

// Initialize database before handling API requests
app.use(async (req, res, next) => {
  try {
    await db.initDb()
    next()
  } catch (error) {
    console.error('Database initialization error:', error)

    res.status(500).json({
      message: 'Database connection failed'
    })
  }
})

app.get('/', (req, res) => {
  res.json({
    message: 'Caterease Authentication API is running!'
  })
})

app.get('/api/test-db', async (req, res) => {
  try {
    const result = await db.execute('SELECT 1 AS status')

    res.json({
      message: 'Database connected successfully!',
      database: Number(result.rows[0].status) === 1
    })
  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Database connection failed'
    })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/orders', orderRoutes)

// Local development
if (require.main === module) {
  const PORT = process.env.PORT || 3000

  app.listen(PORT, () => {
    console.log(`Caterease API running at http://localhost:${PORT}`)
  })
}

module.exports = app
