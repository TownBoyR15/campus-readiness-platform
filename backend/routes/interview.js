const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')

const SECRET = "mysupersecretkey123"
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || "PASTE_YOUR_CLAUDE_API_KEY_HERE"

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

const personas = {
  hr: 'You are a professional but warm HR interviewer conducting an HR round for an Indian engineering student campus placement interview. Ask about strengths, weaknesses, teamwork, motivation, and career goals.',
  technical: 'You are a technical interviewer conducting a technical round for an Indian engineering student campus placement interview. Ask about core CS fundamentals, problem solving approach, and their projects.',
  behavioral: 'You are conducting a behavioral and situational interview for an Indian engineering student campus placement. Ask situational questions about conflict resolution, leadership, deadlines, and failure.',
}

router.post('/message', authMiddleware, async (req, res) => {
  try {
    const { type, domain, messages, action, questionCount } = req.body
    const persona = personas[type] || personas.hr
    const maxQuestions = questionCount || 5

    let systemPrompt = persona
    if (domain) systemPrompt += ` The candidate is focused on the ${domain} domain — tailor at least one question toward it.`

    if (action === 'feedback') {
      systemPrompt += `

The interview has ended. Based on the full conversation, respond with ONLY valid JSON, no markdown, no code fences, no extra text — exactly this structure:
{"communication": number 1-10, "confidence": number 1-10, "technical": number 1-10, "strengths": ["short string","short string","short string"], "improvements": ["short string","short string","short string"], "overallVerdict": "one short paragraph summary", "recommendation": "Ready" or "Needs Practice" or "Not Ready"}`
    } else {
      systemPrompt += `

Ask exactly ONE question at a time. Keep each response concise — a brief 1 sentence acknowledgment of the previous answer (skip this for the very first question) followed by the next question. After a total of ${maxQuestions} questions have been asked, end your final message with exactly this sentence and nothing else after it: "That concludes our interview. Thank you!"`
    }

    const claudeMessages = (messages || []).map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.text
    }))

    if (claudeMessages.length === 0) {
      claudeMessages.push({ role: 'user', content: 'Please begin the interview.' })
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        system: systemPrompt,
        messages: claudeMessages
      })
    })

    const data = await response.json()

    if (!response.ok) {
      console.log('Claude API error:', data)
      return res.status(500).json({ message: 'AI service error. Please try again.' })
    }

    const reply = data.content?.[0]?.text || 'Sorry, I could not generate a response.'
    res.json({ reply })
  } catch (err) {
    console.log('Interview error:', err.message)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router