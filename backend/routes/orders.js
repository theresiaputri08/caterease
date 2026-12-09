
const express = require('express')
const db = require('../database/database')
const authenticateToken = require('../middleware/authMiddleware')

const router = express.Router()

const packages = {
  'Daily Meals': 25000,
  'Event Catering': 35000,
  'Snack Box': 15000
}

// CREATE ORDER
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      customer,
      email,
      phone,
      package: packageName,
      quantity,
      eventDate,
      address,
      notes
    } = req.body || {}

    if (
      typeof customer !== 'string' || !customer.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof phone !== 'string' || !phone.trim() ||
      !packageName || !eventDate ||
      typeof address !== 'string' || !address.trim()
    ) {
      return res.status(400).json({
        message: 'Semua data wajib harus diisi'
      })
    }

    const price = packages[packageName]

    if (!price) {
      return res.status(400).json({
        message: 'Paket catering tidak valid'
      })
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: 'Jumlah pesanan tidak valid'
      })
    }

    if (
      typeof eventDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) ||
      !Number.isFinite(Date.parse(eventDate)) ||
      new Date(eventDate).toISOString().slice(0, 10) !== eventDate
    ) {
      return res.status(400).json({
        message: 'Tanggal acara tidak valid'
      })
    }

    const total = price * quantity
    const orderCode = `CE-${Date.now()}-${req.user.id}`

    const result = await db.execute({
      sql: `
        INSERT INTO orders (
          order_code, user_id, customer_name,
          email, phone, package_name, price,
          quantity, total, event_date, address, notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      args: [
        orderCode,
        req.user.id,
        customer.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        packageName,
        price,
        quantity,
        total,
        eventDate,
        address.trim(),
        typeof notes === 'string' ? notes.trim() : ''
      ]
    })

    const order = await db.execute({
      sql: 'SELECT * FROM orders WHERE id = ?',
      args: [result.lastInsertRowid]
    })

    return res.status(201).json({
      message: 'Pesanan berhasil dibuat',
      order: order.rows[0]
    })

  } catch (error) {
    console.error('Create order error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// GET CUSTOMER ORDERS
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await db.execute({
      sql: `
        SELECT * FROM orders
        WHERE user_id = ?
        ORDER BY created_at DESC
      `,
      args: [req.user.id]
    })

    return res.json({
      message: 'Data pesanan berhasil diambil',
      orders: result.rows
    })

  } catch (error) {
    console.error('Get orders error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// GET ORDER DETAIL
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await db.execute({
      sql: `
        SELECT * FROM orders
        WHERE id = ? AND user_id = ?
      `,
      args: [req.params.id, req.user.id]
    })

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Pesanan tidak ditemukan'
      })
    }

    return res.json({
      message: 'Detail pesanan berhasil diambil',
      order: result.rows[0]
    })

  } catch (error) {
    console.error('Get order detail error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

module.exports = router
