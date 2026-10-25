import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { sanitizeInput, validateEmail } from '../utils/security'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const cleanEmail = sanitizeInput(email)
    const cleanPassword = sanitizeInput(password)
    if (!validateEmail(cleanEmail)) { setError('Please enter a valid email'); setLoading(false); return }
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: cleanPassword })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Login failed') }
      else { localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); navigate('/dashboard') }
    } catch { setError('Cannot connect to server') }
    setLoading(false)
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh', width: '100%', overflow: 'hidden', background: 'hsl(201, 100%, 13%)' }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&display=swap');

        .cr-liquid-glass {
          background: rgba(255, 255, 255, 0.01);
          background-blend-mode: luminosity;
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          border: none;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);
          position: relative;
          overflow: hidden;
        }
        .cr-liquid-glass::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1.4px;
          background: linear-gradient(180deg,
            rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.15) 20%,
            rgba(255,255,255,0) 40%, rgba(255,255,255,0) 60%,
            rgba(255,255,255,0.15) 80%, rgba(255,255,255,0.45) 100%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        @keyframes cr-fade-rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .cr-fade-rise { animation: cr-fade-rise 0.8s ease-out both; }
        .cr-fade-rise-delay { animation: cr-fade-rise 0.8s ease-out 0.2s both; }
        .cr-fade-rise-delay-2 { animation: cr-fade-rise 0.8s ease-out 0.4s both; }

        .cr-nav-links { display: none; }
        @media (min-width: 768px) {
          .cr-nav-links { display: flex; }
        }

        .cr-input::placeholder { color: hsl(240, 4%, 66%); }
        .cr-input:focus { border-color: rgba(255,255,255,0.35) !important; }
      `}</style>

      {/* Fullscreen looping video background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
      >
        <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4" type="video/mp4" />
      </video>

      {/* NAV */}
      <nav style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px', maxWidth: '1280px', margin: '0 auto' }}>
        <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: '30px', letterSpacing: '-0.5px', color: 'hsl(0, 0%, 100%)' }}>
          Campus Readiness
        </span>

        <div className="cr-nav-links" style={{ alignItems: 'center', gap: '32px' }}>
          {['Home', 'Tests', 'Domains', 'About'].map((item, i) => (
            <a key={item} href="#" style={{ fontSize: '14px', color: i === 0 ? 'hsl(0, 0%, 100%)' : 'hsl(240, 4%, 66%)', textDecoration: 'none', transition: 'color 200ms ease' }}
              onMouseEnter={e => e.target.style.color = 'hsl(0, 0%, 100%)'}
              onMouseLeave={e => e.target.style.color = i === 0 ? 'hsl(0, 0%, 100%)' : 'hsl(240, 4%, 66%)'}
            >
              {item}
            </a>
          ))}
        </div>

        <Link to="/register" className="cr-liquid-glass" style={{ borderRadius: '100px', padding: '10px 24px', fontSize: '14px', color: 'hsl(0, 0%, 100%)', textDecoration: 'none', transition: 'transform 200ms ease', display: 'inline-block' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          Create Account
        </Link>
      </nav>

      {/* HERO */}
      <section style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '64px 24px 80px', maxWidth: '1280px', margin: '0 auto' }}>

        <h1 className="cr-fade-rise" style={{
          fontFamily: "'Instrument Serif', serif",
          fontWeight: 400,
          fontSize: 'clamp(38px, 7vw, 88px)',
          lineHeight: 0.98,
          letterSpacing: '-2px',
          maxWidth: '900px',
          color: 'hsl(0, 0%, 100%)',
          textShadow: '0 2px 24px rgba(0,0,0,0.35)',
          margin: 0,
        }}>
          Where <em style={{ fontStyle: 'normal', color: 'hsl(240, 4%, 66%)' }}>preparation</em> becomes <em style={{ fontStyle: 'normal', color: 'hsl(240, 4%, 66%)' }}>the moment you were ready for.</em>
        </h1>

        <p className="cr-fade-rise-delay" style={{
          fontFamily: "'Inter', sans-serif",
          fontWeight: 400,
          fontSize: 'clamp(15px, 1.6vw, 18px)',
          color: 'hsl(240, 4%, 66%)',
          maxWidth: '600px',
          marginTop: '32px',
          lineHeight: 1.7,
        }}>
          Built for engineering students preparing with intent — proctored placement tests, real interview practice, and a clear path through placement season, all in one focused space.
        </p>

        {/* Real login form, styled as the hero's glass CTA */}
        <div className="cr-fade-rise-delay-2 cr-liquid-glass" style={{ borderRadius: '24px', padding: '36px', marginTop: '48px', width: '100%', maxWidth: '380px' }}>
          {error && (
            <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px', color: '#FCA5A5', fontFamily: "'Inter', sans-serif" }}>
              {error}
            </div>
          )}
          <form onSubmit={handleLogin}>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="cr-input"
              style={{
                width: '100%', background: 'hsl(0, 0%, 10%)', border: '1px solid hsl(0, 0%, 18%)',
                borderRadius: '12px', padding: '13px 16px', fontSize: '14px', color: 'hsl(0, 0%, 100%)',
                outline: 'none', fontFamily: "'Inter', sans-serif", marginBottom: '12px', transition: 'border-color 150ms ease',
              }}
            />
            <input
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Password"
              className="cr-input"
              style={{
                width: '100%', background: 'hsl(0, 0%, 10%)', border: '1px solid hsl(0, 0%, 18%)',
                borderRadius: '12px', padding: '13px 16px', fontSize: '14px', color: 'hsl(0, 0%, 100%)',
                outline: 'none', fontFamily: "'Inter', sans-serif", marginBottom: '20px', transition: 'border-color 150ms ease',
              }}
            />
            <button
              type="submit"
              disabled={loading}
              className="cr-liquid-glass"
              style={{
                width: '100%', border: 'none', borderRadius: '100px', padding: '14px', fontSize: '15px',
                fontWeight: 500, color: 'hsl(0, 0%, 100%)', cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: "'Inter', sans-serif", transition: 'transform 200ms ease', opacity: loading ? 0.6 : 1,
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'scale(1.03)' }}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              {loading ? 'Signing in...' : 'Begin Session'}
            </button>
          </form>

          <p style={{ fontSize: '12px', color: 'hsl(240, 4%, 66%)', marginTop: '20px', fontFamily: "'Inter', sans-serif" }}>
            No account yet?{' '}
            <Link to="/register" style={{ color: 'hsl(0, 0%, 100%)', textDecoration: 'none' }}>Create one free</Link>
          </p>
          <p style={{ marginTop: '10px' }}>
            <Link to="/admin/login" style={{ fontSize: '11px', color: 'hsl(240, 4%, 46%)', textDecoration: 'none' }}>Admin login →</Link>
          </p>
        </div>

      </section>
    </div>
  )
}