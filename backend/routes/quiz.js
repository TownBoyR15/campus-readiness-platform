const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const pool = require('../db')

const SECRET = "mysupersecretkey123"

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'No token provided' })
  try {
    const decoded = jwt.verify(token, SECRET)
    req.user = decoded
    next()
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

// GET 10 random questions (used by Quick Quiz)
router.get('/questions', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, question, options, answer, category FROM questions ORDER BY RANDOM() LIMIT 10'
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST submit a score — tagged as 'quiz' or 'placement'
router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { score, totalQuestions, timeTaken, testType } = req.body
    const type = testType === 'placement' ? 'placement' : 'quiz'

    await pool.query(
      'INSERT INTO scores (user_id, score, total_questions, time_taken, test_type) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, score, totalQuestions, timeTaken || 0, type]
    )
    res.status(201).json({ message: 'Score submitted' })
  } catch (err) {
    console.log(err.message)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET my scores
router.get('/my-scores', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM scores WHERE user_id = $1 ORDER BY attempted_at DESC',
      [req.user.id]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET leaderboard — filtered by ?type=placement or ?type=quiz
router.get('/leaderboard', authMiddleware, async (req, res) => {
  try {
    const type = req.query.type === 'placement' ? 'placement' : 'quiz'

    const result = await pool.query(`
      SELECT
        u.name,
        u.email,
        MAX(s.score) as best_score,
        MAX(s.total_questions) as best_total,
        COUNT(s.id) as total_attempts
      FROM scores s
      JOIN users u ON u.id = s.user_id
      WHERE s.test_type = $1
      GROUP BY u.id, u.name, u.email
      ORDER BY best_score DESC
      LIMIT 20
    `, [type])

    const withRank = result.rows.map((r, i) => ({
      rank: i + 1,
      badge: i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null,
      name: r.name,
      email: r.email,
      bestScore: r.best_score,
      bestTotal: r.best_total,
      totalAttempts: parseInt(r.total_attempts)
    }))

    res.json(withRank)
  } catch (err) {
    console.log(err.message)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router