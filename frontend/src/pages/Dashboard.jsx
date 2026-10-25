import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { resetSessionTimeout, clearSessionTimeout, getToken } from '../utils/security'
import Navbar from '../components/Navbar'

const quotes = [
  { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "Great things never come from comfort zones.", author: "Unknown" },
  { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
  { text: "Opportunities don't happen. You create them.", author: "Chris Grosser" },
  { text: "The harder you work, the greater you'll feel when you achieve it.", author: "Unknown" },
  { text: "Dream it. Wish it. Do it.", author: "Unknown" },
]

const PLACEMENT_DATE = new Date('2027-02-01')

function Countdown() {
  const [t, setT] = useState({})
  useEffect(() => {
    const calc = () => {
      const diff = PLACEMENT_DATE - new Date()
      if (diff <= 0) { setT({ done: true }); return }
      setT({ d: Math.floor(diff / 864e5), h: Math.floor(diff % 864e5 / 36e5), m: Math.floor(diff % 36e5 / 6e4), s: Math.floor(diff % 6e4 / 1e3) })
    }
    calc(); const id = setInterval(calc, 1000)
    return () => clearInterval(id)
  }, [])
  if (t.done) return <div style={{ textAlign: 'center', padding: '16px', color: '#16A34A', fontWeight: 700 }}>Placement season is here!</div>
  return (
    <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '20px', padding: '20px' }}>
      <p style={{ fontSize: '11px', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '14px' }}>Placement Countdown</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px' }}>
        {[['d', 'Days'], ['h', 'Hrs'], ['m', 'Mins'], ['s', 'Secs']].map(([k, l]) => (
          <div key={k} style={{ background: '#f5f5f0', borderRadius: '14px', padding: '12px 6px', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', lineHeight: 1 }}>{String(t[k] ?? 0).padStart(2, '0')}</div>
            <div style={{ fontSize: '10px', color: '#888', fontWeight: 500, marginTop: '4px' }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Streak() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const today = new Date().getDay()
  const activeCount = today === 0 ? 7 : today
  return (
    <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '20px', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, color: '#888', textTransform: 'uppercase', letterSpacing: '1px' }}>Practice Streak</p>
        <span style={{ fontSize: '14px', fontWeight: 900, color: '#F59E0B' }}>4 days</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '4px' }}>
        {days.map((d, i) => {
          const active = i < activeCount
          const isToday = i === activeCount - 1
          return (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ width: '100%', aspectRatio: 1, borderRadius: '9px', background: isToday ? '#0a0a0a' : active ? '#DCFCE7' : '#f5f5f0', border: isToday ? '2px solid #0a0a0a' : '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: isToday ? '#fff' : active ? '#15803D' : '#ccc', fontWeight: 700, marginBottom: '4px' }}>{active ? '✓' : ''}</div>
              <span style={{ fontSize: '9px', color: '#bbb', fontWeight: 500 }}>{d}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({ totalQuizzes: 0, bestScore: 0, avgScore: 0, rank: '--' })
  const [loading, setLoading] = useState(true)
  const [quote] = useState(() => quotes[new Date().getDay() % quotes.length])
  const navigate = useNavigate()

  useEffect(() => {
    fetchUser()
    resetSessionTimeout(navigate)
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    const reset = () => resetSessionTimeout(navigate)
    events.forEach(e => window.addEventListener(e, reset))
    return () => { clearSessionTimeout(); events.forEach(e => window.removeEventListener(e, reset)) }
  }, [])

  const fetchUser = async () => {
    try {
      const token = getToken()
      if (!token) { navigate('/login'); return }
      const res = await fetch('http://localhost:5000/api/auth/me', { headers: { Authorization: 'Bearer ' + token } })
      const data = await res.json()
      if (!res.ok) { localStorage.removeItem('token'); navigate('/login'); return }
      setUser(data)
      const statsRes = await fetch('http://localhost:5000/api/user/stats', { headers: { Authorization: 'Bearer ' + token } })
      const statsData = await statsRes.json()
      setStats(statsData)
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <p style={{ color: '#888' }}>Loading your dashboard...</p>
    </div>
  )

  const cardStyles = [
    { bg: '#f6bbbb', iconBg: 'rgba(255,255,255,0.1)', titleColor: '#fff', descColor: 'rgba(255,255,255,0.6)', pillBg: 'rgba(255,255,255,0.1)', pillColor: 'rgba(255,255,255,0.7)' },
    { bg: '#DCFCE7', iconBg: 'rgba(50, 173, 95, 0.15)', titleColor: '#15803D', descColor: '#15803D', pillBg: 'rgba(22,163,74,0.15)', pillColor: '#15803D' },
    { bg: '#FEF9C3', iconBg: 'rgba(245,158,11,0.15)', titleColor: '#92400E', descColor: '#92400E', pillBg: 'rgba(245,158,11,0.15)', pillColor: '#92400E' },
    { bg: '#EDE9FE', iconBg: 'rgba(139,92,246,0.15)', titleColor: '#5B21B6', descColor: '#5B21B6', pillBg: 'rgba(139,92,246,0.15)', pillColor: '#5B21B6' },
  ]

  const actions = [
    { icon: '🎯', label: 'Placement Tests', desc: 'Aptitude · Technical · Coding · HR · Verbal', path: '/tests', pill: 'All 5 formats' },
    { icon: '📝', label: 'Quick Quiz', desc: '10 random MCQ questions to sharpen your skills', path: '/quiz', pill: 'Instant start' },
    { icon: '🌐', label: 'Domain Explorer', desc: 'IoT · Cyber Security · AI/ML · 6 domains', path: '/domains', pill: '6 domains' },
    { icon: '🏆', label: 'Leaderboard', desc: 'See your rank vs other students live', path: '/leaderboard', pill: 'Updated live' },
    { icon: '💼', label: 'Career Paths', desc: 'Suggestions based on your quiz score', path: '/careers', pill: 'Personalized' },
    { icon: '🤖', label: 'AI Career Chat', desc: 'Ask Claude AI anything about placements', path: '/chat', pill: 'Powered by Claude' },
    { icon: '📄', label: 'Resume Tips', desc: 'Build a resume recruiters actually want', path: '/resume', pill: '10 categories' },
    { icon: '🎤', label: 'AI Mock Interview', desc: 'Practice with voice or text, get instant feedback', path: '/interview', pill: 'New! Voice enabled' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar userName={user && user.name} />

      <section style={{ padding: '48px 40px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center', minHeight: '380px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fff', border: '1px solid #e5e5e5', borderRadius: '100px', padding: '6px 16px', marginBottom: '20px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16A34A' }} />
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#0a0a0a' }}>Welcome back to your dashboard</span>
          </div>
          <h1 style={{ fontSize: 'clamp(32px,4vw,48px)', fontWeight: 900, color: '#0a0a0a', lineHeight: 1.05, letterSpacing: '-2px', marginBottom: '16px' }}>
            Hello, <span style={{ color: '#16A34A' }}>{user && user.name ? user.name.split(' ')[0] : ''}!</span> 👋
          </h1>
          <p style={{ fontSize: '15px', color: '#666', lineHeight: 1.75, marginBottom: '24px', maxWidth: '380px' }}>
            "{quote.text}" <span style={{ color: '#999' }}>— {quote.author}</span>
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '32px' }}>
            <button onClick={() => navigate('/tests')} style={{ fontSize: '14px', fontWeight: 700, color: '#fff', background: '#0a0a0a', border: 'none', padding: '14px 28px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '8px' }}
              onMouseEnter={e => { e.target.style.background = '#16A34A'; e.target.style.transform = 'translateY(-2px)' }}
              onMouseLeave={e => { e.target.style.background = '#0a0a0a'; e.target.style.transform = 'translateY(0)' }}
            >
              Start a Test →
            </button>
            <button onClick={() => navigate('/domains')} style={{ fontSize: '14px', fontWeight: 600, color: '#0a0a0a', background: '#fff', border: '1.5px solid #e5e5e5', padding: '13px 24px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}
              onMouseEnter={e => e.target.style.borderColor = '#0a0a0a'}
              onMouseLeave={e => e.target.style.borderColor = '#e5e5e5'}
            >
              Explore Domains
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
          <div style={{ position: 'relative', width: '320px', height: '380px' }}>
            <div style={{ position: 'absolute', width: '280px', height: '280px', background: '#DCFCE7', borderRadius: '50%', top: '20px', left: '20px', zIndex: 0 }} />
            <div style={{ position: 'absolute', width: '160px', height: '160px', background: '#FEF9C3', top: '0px', right: '10px', borderRadius: '40% 60% 70% 30%', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '240px', height: '340px', background: 'linear-gradient(180deg,#86EFAC 0%,#DCFCE7 100%)', borderRadius: '120px 120px 0 0', zIndex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden' }}>
              <span style={{ fontSize: '110px', lineHeight: 1 }}>🧑‍💻</span>
            </div>

            <div style={{ position: 'absolute', top: '30px', right: '-20px', background: '#fff', borderRadius: '16px', padding: '12px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 10 }}>
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>🏆</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0a0a0a' }}>Your Rank</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16A34A' }}>#{stats.rank}</div>
            </div>
            <div style={{ position: 'absolute', top: '180px', left: '-30px', background: '#fff', borderRadius: '16px', padding: '12px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 10 }}>
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>📊</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0a0a0a' }}>Best Score</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16A34A' }}>{stats.bestScore}/10</div>
            </div>
            <div style={{ position: 'absolute', bottom: '70px', right: '-20px', background: '#fff', borderRadius: '16px', padding: '12px 16px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 10 }}>
              <div style={{ fontSize: '18px', marginBottom: '4px' }}>📝</div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#0a0a0a' }}>Quizzes</div>
              <div style={{ fontSize: '18px', fontWeight: 900, color: '#16A34A' }}>{stats.totalQuizzes}</div>
            </div>
          </div>
        </div>
      </section>

      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '0 40px 48px' }}>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '20px' }}>
          {[
            { label: 'Quizzes Taken', value: stats.totalQuizzes, icon: '📝' },
            { label: 'Average Score', value: stats.avgScore + '%', icon: '📊' },
            { label: 'Best Score', value: stats.bestScore + '/10', icon: '⭐' },
            { label: 'Your Rank', value: '#' + stats.rank, icon: '🏆' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#fff', border: '1px solid #eee', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ fontSize: '20px', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontSize: '26px', fontWeight: 900, color: '#16A34A', letterSpacing: '-0.5px' }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: '#888', marginTop: '4px', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '48px' }}>
          <Countdown />
          <Streak />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
          <div>
            <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Quick actions</p>
            <h2 style={{ fontSize: '28px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.8px' }}>Everything in one place</h2>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px' }}>
          {actions.map((a, i) => {
            const c = cardStyles[i % 4]
            return (
              <div key={i} onClick={() => navigate(a.path)}
                style={{ background: c.bg, borderRadius: '20px', padding: '24px 20px', cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{ width: '44px', height: '44px', borderRadius: '13px', background: c.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', marginBottom: '18px' }}>
                  {a.icon}
                </div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: c.titleColor, marginBottom: '6px', letterSpacing: '-0.2px' }}>{a.label}</div>
                <div style={{ fontSize: '11px', color: c.descColor, lineHeight: 1.6 }}>{a.desc}</div>
                <div style={{ display: 'inline-flex', fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '100px', marginTop: '14px', background: c.pillBg, color: c.pillColor }}>{a.pill}</div>
              </div>
            )
          })}
        </div>

        <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '20px', padding: '28px', marginTop: '24px' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '16px' }}>Your Profile</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[
              { label: 'Full Name', value: user && user.name },
              { label: 'Email', value: user && user.email },
              { label: 'Role', value: user && user.role },
              { label: 'Member Since', value: user && user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN') : 'N/A' },
            ].map((p, i) => (
              <div key={i} style={{ background: '#f5f5f0', border: '1px solid #eee', borderRadius: '14px', padding: '14px 16px' }}>
                <p style={{ fontSize: '11px', color: '#bbb', fontWeight: 500, marginBottom: '4px' }}>{p.label}</p>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a' }}>{p.value}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
