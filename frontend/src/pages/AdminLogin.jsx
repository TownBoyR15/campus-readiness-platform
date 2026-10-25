import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('faculty')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('http://localhost:5000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Login failed') }
      else {
        localStorage.setItem('adminToken', data.token)
        localStorage.setItem('adminRole', data.admin.role)
        localStorage.setItem('adminName', data.admin.name)
        navigate('/admin/dashboard')
      }
    } catch { setError('Cannot connect to server') }
    setLoading(false)
  }

  const roles = [
    { value: 'faculty', label: 'Faculty', icon: '👨‍🏫' },
    { value: 'tnp', label: 'TnP', icon: '🏢' },
    { value: 'hod', label: 'HOD', icon: '🎓' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', display: 'flex', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Left panel */}
      <div style={{ flex: 1, background: '#0a0a0a', padding: '48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '64px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L13 4V12L8 15L3 12V4L8 1Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="8" cy="8" r="2" fill="white" opacity="0.9"/></svg>
            </div>
            <span style={{ fontSize: '16px', fontWeight: 900, color: '#fff' }}>Campus Readiness</span>
          </div>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px' }}>Admin portal</p>
          <h2 style={{ fontSize: '40px', fontWeight: 900, color: '#fff', letterSpacing: '-2px', lineHeight: 1.05, marginBottom: '20px' }}>
            Manage your<br/>platform with<br/><span style={{ color: '#16A34A' }}>full control</span>
          </h2>
          <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.8, maxWidth: '300px' }}>
            Add and manage quiz questions, view student scores and track placement progress.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '24px' }}>
          {[['👥', 'Students'], ['📝', 'Questions'], ['📊', 'Analytics']].map(([icon, label], i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '16px', flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '22px', marginBottom: '6px' }}>{icon}</div>
              <div style={{ fontSize: '11px', color: '#444', fontWeight: 600 }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', width: '200px', height: '200px', background: 'rgba(22,163,74,0.06)', borderRadius: '50%', top: '-50px', right: '-50px', pointerEvents: 'none' }} />
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.8px', marginBottom: '8px' }}>Admin Login</h1>
          <p style={{ fontSize: '14px', color: '#999', marginBottom: '32px' }}>Sign in to access the admin dashboard</p>

          {/* Role selector */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '10px' }}>Login as</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
              {roles.map(r => (
                <button
                  key={r.value} type="button" onClick={() => setRole(r.value)}
                  style={{ padding: '12px 8px', borderRadius: '14px', border: `1.5px solid ${role === r.value ? '#0a0a0a' : '#ebebeb'}`, background: role === r.value ? '#0a0a0a' : '#fff', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}
                >
                  <span style={{ fontSize: '20px' }}>{r.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: role === r.value ? '#fff' : '#555' }}>{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ background: '#fff', border: '1.5px solid #fecaca', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px', fontSize: '13px', color: '#dc2626', fontWeight: 500 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {[
              { label: 'Email address', type: 'email', val: email, set: setEmail, ph: 'admin@campus.com' },
              { label: 'Password', type: 'password', val: password, set: setPassword, ph: 'Enter your password' }
            ].map((f, i) => (
              <div key={i} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>{f.label}</label>
                <input
                  type={f.type} required value={f.val}
                  onChange={e => f.set(e.target.value)}
                  placeholder={f.ph}
                  style={{ width: '100%', background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '12px', padding: '13px 16px', fontSize: '14px', color: '#0a0a0a', outline: 'none', transition: 'border-color 0.15s', fontFamily: 'inherit' }}
                  onFocus={e => e.target.style.borderColor = '#0a0a0a'}
                  onBlur={e => e.target.style.borderColor = '#ebebeb'}
                />
              </div>
            ))}
            <button
              type="submit" disabled={loading}
              style={{ width: '100%', background: loading ? '#f5f5f0' : '#0a0a0a', color: loading ? '#bbb' : '#fff', border: 'none', padding: '14px', borderRadius: '100px', fontSize: '14px', fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', marginTop: '8px', transition: 'background 0.15s' }}
              onMouseEnter={e => { if (!loading) e.target.style.background = '#16A34A' }}
              onMouseLeave={e => { if (!loading) e.target.style.background = '#0a0a0a' }}
            >
              {loading ? 'Signing in...' : `Login as ${role === 'tnp' ? 'TnP Coordinator' : role === 'hod' ? 'HOD' : 'Faculty'} →`}
            </button>
          </form>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button onClick={() => navigate('/login')} style={{ fontSize: '13px', color: '#bbb', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
              ← Back to student login
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}