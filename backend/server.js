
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

app.get('/', (req, res) => {
  res.json({
    message: 'Caterease Authentication API is running!'
  })
})

app.get('/api/test-db', (req, res) => {
  try {
    const result = db.prepare('SELECT 1 AS status').get()

    res.json({
      message: 'Database connected successfully!',
      database: result.status === 1
    })
  } catch (error) {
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

// Vercel
module.exports = app
