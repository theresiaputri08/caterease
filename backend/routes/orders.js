
const express = require('express')
const db = require('../database/database')
const authenticateToken = require('../middleware/authMiddleware')

const router = express.Router()

// Daftar paket dan harga resmi
const packages = {
  'Daily Meals': 25000,
  'Event Catering': 35000,
  'Snack Box': 15000
}

// CREATE ORDER
router.post('/', authenticateToken, (req, res) => {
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
    } = req.body

    // Validasi input wajib
    if (
      !customer?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !packageName ||
      !eventDate ||
      !address?.trim()
    ) {
      return res.status(400).json({
        message: 'Semua data wajib harus diisi'
      })
    }

    // Validasi paket
    const price = packages[packageName]

    if (!price) {
      return res.status(400).json({
        message: 'Paket catering tidak valid'
      })
    }

    // Validasi jumlah pesanan
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: 'Jumlah pesanan tidak valid'
      })
    }

    // Validasi tanggal acara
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

    const result = db.prepare(`
      INSERT INTO orders (
        order_code,
        user_id,
        customer_name,
        email,
        phone,
        package_name,
        price,
        quantity,
        total,
        event_date,
        address,
        notes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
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
    )

    const order = db.prepare(`
      SELECT *
      FROM orders
      WHERE id = ?
    `).get(result.lastInsertRowid)

    return res.status(201).json({
      message: 'Pesanan berhasil dibuat',
      order
    })

  } catch (error) {
    console.error('Create order error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// GET CUSTOMER ORDERS
router.get('/', authenticateToken, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT *
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id)

    return res.json({
      message: 'Data pesanan berhasil diambil',
      orders
    })

  } catch (error) {
    console.error('Get orders error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// GET ORDER DETAIL
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const order = db.prepare(`
      SELECT *
      FROM orders
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.id)

    if (!order) {
      return res.status(404).json({
        message: 'Pesanan tidak ditemukan'
      })
    }

    return res.json({
      message: 'Detail pesanan berhasil diambil',
      order
    })

  } catch (error) {
    console.error('Get order detail error:', error)

    return res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

module.exports = router
