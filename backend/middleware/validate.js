// Input sanitization helper
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
}

const validateMessage = (req, res, next) => {
  if (req.body.message) {
    req.body.message = sanitizeInput(req.body.message)

    if (req.body.message.length === 0) {
      return res.status(400).json({ message: 'Message cannot be empty' })
    }

    if (req.body.message.length > 500) {
      return res.status(400).json({ message: 'Message too long. Max 500 characters.' })
    }
  }
  next()
}

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' })
  }

  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters' })
  }

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'Invalid email format' })
  }

  if (typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  req.body.name = sanitizeInput(name)
  req.body.email = email.toLowerCase().trim()

  next()
}

module.exports = { validateMessage, validateRegister, sanitizeInput }