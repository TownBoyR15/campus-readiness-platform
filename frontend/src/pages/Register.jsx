import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { sanitizeInput, validateEmail, validateName, validatePassword } from '../utils/security'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const cn = sanitizeInput(name), ce = sanitizeInput(email), cp = sanitizeInput(password)
    if (!validateName(cn)) { setError('Name must be 2-50 letters'); setLoading(false); return }
    if (!validateEmail(ce)) { setError('Please enter a valid email'); setLoading(false); return }
    if (!validatePassword(cp)) { setError('Password must be at least 6 characters'); setLoading(false); return }
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cn, email: ce, password: cp })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Registration failed') }
      else { localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); navigate('/dashboard') }
    } catch { setError('Cannot connect to server') }
    setLoading(false)
  }

  const inp = (val, set, ph, type = 'text') => ({
    value: val, onChange: e => set(e.target.value), placeholder: ph, type,
    style: { width: '100%', background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '12px', padding: '13px 16px', fontSize: '14px', color: '#0a0a0a', outline: 'none', transition: 'border-color 0.15s' },
    onFocus: e => e.target.style.borderColor = '#0a0a0a',
    onBlur: e => e.target.style.borderColor = '#ebebeb'
  })

  return (
    <div style={{ minHeight: '100vh', background: 'transparent', display: 'flex', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Left panel — transparent, video shows through here */}
      <div style={{ flex: 1, background: 'transparent', padding: '48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '64px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L13 4V12L8 15L3 12V4L8 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="8" cy="8" r="2" fill="white" opacity="0.9"/></svg>
            </div>
            <span style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Campus Readiness</span>
          </div>
          <h2 style={{ fontSize: '42px', fontWeight: 900, color: '#fff', letterSpacing: '-2px', lineHeight: 1.05, marginBottom: '20px' }}>
            Start your<br/>placement<br/><span style={{ color: '#16A34A' }}>journey today</span>
          </h2>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.8 }}>
            Create your free account and start preparing for campus placements right now.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '32px' }}>
          {[['Free', 'Forever'], ['5', 'Test types'], ['AI', 'Career guide']].map(([v, l], i) => (
            <div key={i}>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px' }}>{v}</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', marginTop: '3px' }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form. Explicit solid white background */}
      <div style={{ flex: 1, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.8px', marginBottom: '8px' }}>Create account</h1>
          <p style={{ fontSize: '14px', color: '#999', marginBottom: '36px' }}>Join Campus Readiness for free</p>

          {error && (
            <div style={{ background: '#fff', border: '1.5px solid #fecaca', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#dc2626', fontWeight: 500 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {[
              { label: 'Full Name', val: name, set: setName, ph: 'Your full name' },
              { label: 'Email address', val: email, set: setEmail, ph: 'your@email.com', type: 'email' },
              { label: 'Password', val: password, set: setPassword, ph: 'Min 6 characters', type: 'password' }
            ].map((f, i) => (
              <div key={i} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>{f.label}</label>
                <input required {...inp(f.val, f.set, f.ph, f.type || 'text')} />
              </div>
            ))}
            <button
              type="submit" disabled={loading}
              style={{ width: '100%', background: loading ? '#555' : '#0a0a0a', color: '#fff', border: 'none', padding: '14px', borderRadius: '100px', fontSize: '14px', fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', marginTop: '8px', transition: 'background 0.15s' }}
              onMouseEnter={e => { if (!loading) e.target.style.background = '#16A34A' }}
              onMouseLeave={e => { if (!loading) e.target.style.background = '#0a0a0a' }}
            >
              {loading ? 'Creating account...' : 'Create free account →'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: '13px', color: '#999', marginTop: '24px' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#0a0a0a', fontWeight: 700 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}