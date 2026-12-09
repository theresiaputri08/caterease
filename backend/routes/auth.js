const express = require('express')
const bcrypt = require('bcryptjs')
const db = require('../database/database')
const jwt = require('jsonwebtoken')
const router = express.Router()
const authenticateToken = require('../middleware/authMiddleware')

// REGISTER
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body || {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Semua field wajib diisi'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password minimal 8 karakter'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = db.prepare(
      'SELECT id FROM users WHERE email = ?'
    ).get(normalizedEmail)

    if (existingUser) {
      return res.status(409).json({
        message: 'Email sudah terdaftar'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const result = db.prepare(`
      INSERT INTO users (name, email, password)
      VALUES (?, ?, ?)
    `).run(
      name.trim(),
      normalizedEmail,
      hashedPassword
    )

    res.status(201).json({
      message: 'Registrasi berhasil',
      user: {
        id: result.lastInsertRowid,
        name: name.trim(),
        email: normalizedEmail,
        phone: ''
      }
    })

  } catch (error) {
    console.error('Register error:', error)

    res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {}

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Email dan password wajib diisi'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = db.prepare(
      'SELECT * FROM users WHERE email = ?'
    ).get(normalizedEmail)

    if (!user) {
      return res.status(401).json({
        message: 'Email atau password salah'
      })
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Email atau password salah'
      })
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || ''
      }
    })

  } catch (error) {
    console.error('Login error:', error)

    res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// GET CURRENT USER
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, name, email, phone, created_at
      FROM users
      WHERE id = ?
    `).get(req.user.id)

    if (!user) {
      return res.status(404).json({
        message: 'User tidak ditemukan'
      })
    }

    res.json({
      message: 'User berhasil ditemukan',
      user
    })

  } catch (error) {
    console.error('Get user error:', error)

    res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

// UPDATE PROFILE - NAME & PHONE
router.put('/profile', authenticateToken, (req, res) => {
  try {
    const { name, phone } = req.body || {}

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        message: 'Please enter a valid full name.'
      })
    }

    if (
      typeof phone !== 'string' ||
      !/^[0-9+\s()-]{0,20}$/.test(phone)
    ) {
      return res.status(400).json({
        message: 'Invalid phone number.'
      })
    }

    const result = db.prepare(`
      UPDATE users
      SET name = ?, phone = ?
      WHERE id = ?
    `).run(
      name.trim(),
      phone.trim(),
      req.user.id
    )

    if (!result.changes) {
      return res.status(404).json({
        message: 'User not found.'
      })
    }

    const user = db.prepare(`
      SELECT id, name, email, phone, created_at
      FROM users
      WHERE id = ?
    `).get(req.user.id)

    res.json({
      message: 'Profile updated successfully.',
      user
    })

  } catch (error) {
    console.error('Update profile error:', error)

    res.status(500).json({
      message: 'Unable to update profile.'
    })
  }
})

// UPDATE CUSTOMER PROFILE - NAME & EMAIL
router.put('/me', authenticateToken, (req, res) => {
  try {
    const { name, email } = req.body || {}

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: 'Nama dan email wajib diisi'
      })
    }

    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Format email tidak valid'
      })
    }

    const existingUser = db.prepare(`
      SELECT id
      FROM users
      WHERE email = ? AND id != ?
    `).get(normalizedEmail, req.user.id)

    if (existingUser) {
      return res.status(409).json({
        message: 'Email sudah digunakan akun lain'
      })
    }

    db.prepare(`
      UPDATE users
      SET name = ?, email = ?
      WHERE id = ?
    `).run(
      normalizedName,
      normalizedEmail,
      req.user.id
    )

    const updatedUser = db.prepare(`
      SELECT id, name, email, phone, created_at
      FROM users
      WHERE id = ?
    `).get(req.user.id)

    if (!updatedUser) {
      return res.status(404).json({
        message: 'User tidak ditemukan'
      })
    }

    res.json({
      message: 'Profil berhasil diperbarui',
      user: updatedUser
    })

  } catch (error) {
    console.error('Update profile error:', error)

    res.status(500).json({
      message: 'Terjadi kesalahan pada server'
    })
  }
})

module.exports = router