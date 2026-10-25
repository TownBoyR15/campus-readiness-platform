const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization']
    console.log('Auth header:', authHeader)

    if (!authHeader) {
      return res.status(401).json({ message: 'No token provided' })
    }

    const token = authHeader.split(' ')[1]
    console.log('Token:', token ? token.substring(0, 20) + '...' : 'none')

    const decoded = jwt.verify(token, "mysupersecretkey123")
    console.log('Decoded:', decoded)

    req.user = decoded
    next()

  } catch (err) {
    console.log('JWT error:', err.message)
    return res.status(401).json({ message: 'Invalid token' })
  }
}