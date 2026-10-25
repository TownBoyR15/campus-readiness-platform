import DOMPurify from 'dompurify'

// ── SANITIZE INPUT ──
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  return DOMPurify.sanitize(input.trim())
}

// ── VALIDATE EMAIL ──
export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

// ── VALIDATE PASSWORD ──
export const validatePassword = (password) => {
  return password && password.length >= 6
}

// ── VALIDATE NAME ──
export const validateName = (name) => {
  const regex = /^[a-zA-Z\s]{2,50}$/
  return regex.test(name)
}

// ── GET TOKEN SAFELY ──
export const getToken = () => {
  const token = localStorage.getItem('token')
  if (!token || token === 'undefined' || token === 'null') {
    return null
  }
  return token
}

// ── CHECK TOKEN EXPIRY ──
export const isTokenExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const now = Math.floor(Date.now() / 1000)
    return payload.exp < now
  } catch {
    return true
  }
}

// ── SAFE LOGOUT ──
export const safeLogout = (navigate) => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  navigate('/login')
}

// ── SESSION TIMEOUT (15 minutes of inactivity) ──
let timeoutId = null

export const resetSessionTimeout = (navigate) => {
  if (timeoutId) clearTimeout(timeoutId)
  timeoutId = setTimeout(() => {
    safeLogout(navigate)
    alert('Session expired due to inactivity. Please login again.')
  }, 15 * 60 * 1000)
}

export const clearSessionTimeout = () => {
  if (timeoutId) clearTimeout(timeoutId)
}