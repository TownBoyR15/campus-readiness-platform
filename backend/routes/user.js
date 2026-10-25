const express = require('express')
const router = express.Router()
const pool = require('../db')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    )
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body
    if (!name) return res.status(400).json({ message: 'Name is required' })
    const result = await pool.query(
      'UPDATE users SET name = $1 WHERE id = $2 RETURNING id, name, email, role',
      [name, req.user.id]
    )
    res.json({ message: 'Profile updated', user: result.rows[0] })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const scores = await pool.query(
      'SELECT score FROM scores WHERE user_id = $1',
      [req.user.id]
    )
    const rows = scores.rows
    const totalQuizzes = rows.length
    const bestScore = rows.length > 0 ? Math.max(...rows.map(s => s.score)) : 0
    const avgScore = rows.length > 0
      ? Math.round(rows.reduce((a, b) => a + b.score, 0) / rows.length)
      : 0

    const allBest = await pool.query(`
      SELECT user_id, MAX(score) as best
      FROM scores
      GROUP BY user_id
      ORDER BY best DESC
    `)
    const rankIndex = allBest.rows.findIndex(s => s.user_id === req.user.id)
    const rank = rankIndex >= 0 ? rankIndex + 1 : '--'

    res.json({ totalQuizzes, bestScore, avgScore, rank })
  } catch (err) {
    console.log('Stats error:', err.message)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router