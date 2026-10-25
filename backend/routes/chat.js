const express = require('express')
const router = express.Router()
const Anthropic = require('@anthropic-ai/sdk')
const authMiddleware = require('../middleware/authMiddleware')
const { validateMessage } = require('../middleware/validate')
const pool = require('../db')

const client = new Anthropic({
  apiKey: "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"
})

router.post('/message', authMiddleware, validateMessage, async (req, res) => {
  try {
    const { message } = req.body

    if (!message) {
      return res.status(400).json({ message: 'Message is required' })
    }

    const userResult = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [req.user.id]
    )
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }
    const user = userResult.rows[0]

    const today = new Date().toDateString()
    const lastReset = user.last_message_reset
      ? new Date(user.last_message_reset).toDateString()
      : null

    let dailyCount = user.daily_message_count

    if (lastReset !== today) {
      dailyCount = 0
      await pool.query(
        'UPDATE users SET daily_message_count = 0, last_message_reset = NOW() WHERE id = $1',
        [req.user.id]
      )
    }

    if (dailyCount >= 20) {
      return res.status(429).json({
        message: 'Daily limit reached. You can send 20 messages per day.'
      })
    }

    await pool.query(
      'UPDATE users SET daily_message_count = $1 WHERE id = $2',
      [dailyCount + 1, req.user.id]
    )

    const response = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      system: `You are a helpful career guidance assistant for engineering students in India.
      Help with career paths, interview tips, resume advice, placement guidance and skill development.
      Keep responses concise and practical. Only answer career-related questions.`,
      messages: [{ role: 'user', content: message }]
    })

    const reply = response.content[0].text

    res.json({
      reply,
      messagesLeft: 20 - (dailyCount + 1)
    })

  } catch (err) {
    console.log('Chat error:', err.message)
    res.status(500).json({ message: 'Chat error: ' + err.message })
  }
})

router.get('/limit', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT daily_message_count, last_message_reset FROM users WHERE id = $1',
      [req.user.id]
    )
    const user = result.rows[0]
    const today = new Date().toDateString()
    const lastReset = user.last_message_reset
      ? new Date(user.last_message_reset).toDateString()
      : null

    const count = lastReset === today ? user.daily_message_count : 0
    res.json({ messagesLeft: 20 - count })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router