const dns = require("dns")
dns.setServers(["1.1.1.1", "8.8.8.8"])
require("dotenv").config({ path: require("path").join(__dirname, ".env") })

const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
const pool = require('./db')

const app = express()

app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests. Try again after 15 minutes.' }
})
app.use(globalLimiter)

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many login attempts. Try again after 15 minutes.' }
})

app.disable('x-powered-by')

app.get('/', (req, res) => {
  res.json({ message: 'Campus Readiness Platform API running! ✅' })
})

app.use('/api/auth', authLimiter, require('./routes/auth'))
app.use('/api/user', require('./routes/user'))
app.use('/api/quiz', require('./routes/quiz'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api/chat', require('./routes/chat'))
app.use('/api/interview', require('./routes/interview'))

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

app.use((err, req, res, next) => {
  console.error('Global error:', err.message)
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' })
})

pool.connect()
  .then(client => {
    console.log('Neon PostgreSQL connected ✅')
    client.release()
  })
  .catch(err => console.log('Database error:', err.message))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} ✅`)
})