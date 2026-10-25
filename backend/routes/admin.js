const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')

const SECRET = "mysupersecretkey123"
const ADMIN_SECRET = "adminSuperSecret456"

// ── ADMIN LOGIN ──
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'All fields required' })
    }

    const result = await pool.query(
      'SELECT * FROM admins WHERE email = $1',
      [email.toLowerCase().trim()]
    )

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const admin = result.rows[0]
    const match = await bcrypt.compare(password, admin.password)
    if (!match) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { id: admin.id, role: admin.role, isAdmin: true },
      ADMIN_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({
      message: 'Admin login successful',
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
    })
  } catch (err) {
    console.log('Admin login error:', err.message)
    return res.status(500).json({ message: err.message })
  }
})

// ── ADMIN AUTH MIDDLEWARE ──
const adminAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'No token' })
  try {
    const decoded = jwt.verify(token, ADMIN_SECRET)
    if (!decoded.isAdmin) return res.status(403).json({ message: 'Not an admin' })
    req.admin = decoded
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

// ── GET ALL STUDENTS ──
router.get('/students', adminAuth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET ALL QUESTIONS ──
router.get('/questions', adminAuth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM questions ORDER BY category')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── ADD QUESTION ──
router.post('/questions', adminAuth, async (req, res) => {
  try {
    const { question, options, answer, category } = req.body
    if (!question || !options || !answer) {
      return res.status(400).json({ message: 'All fields required' })
    }
    const result = await pool.query(
      'INSERT INTO questions (question, options, answer, category) VALUES ($1, $2, $3, $4) RETURNING *',
      [question, options, answer, category || 'aptitude']
    )
    res.status(201).json({ message: 'Question added', question: result.rows[0] })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── DELETE QUESTION ──
router.delete('/questions/:id', adminAuth, async (req, res) => {
  try {
    await pool.query('DELETE FROM questions WHERE id = $1', [req.params.id])
    res.json({ message: 'Question deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── ADMIN STATS ──
router.get('/stats', adminAuth, async (req, res) => {
  try {
    const students = await pool.query('SELECT COUNT(*) FROM users')
    const quizzes = await pool.query('SELECT COUNT(*) FROM scores')
    const avgScore = await pool.query('SELECT AVG(score) FROM scores')
    const topScore = await pool.query('SELECT MAX(score) FROM scores')

    res.json({
      totalStudents: parseInt(students.rows[0].count),
      totalQuizzes: parseInt(quizzes.rows[0].count),
      avgScore: Math.round(parseFloat(avgScore.rows[0].avg || 0)),
      topScore: parseInt(topScore.rows[0].max || 0)
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router