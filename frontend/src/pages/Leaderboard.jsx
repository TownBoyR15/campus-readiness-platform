import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const tabs = [
  { id: 'placement', label: '🎯 Placement Tests', accent: '#16A34A' },
  { id: 'quiz', label: '📝 Quick Quiz', accent: '#3B82F6' },
]

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('placement')
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => { fetchData(activeTab) }, [activeTab])

  const fetchData = async (type) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const [lRes, uRes] = await Promise.all([
        fetch(`http://localhost:5000/api/quiz/leaderboard?type=${type}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      ])
      const [lData, uData] = await Promise.all([lRes.json(), uRes.json()])
      setLeaderboard(Array.isArray(lData) ? lData : [])
      setCurrentUser(uData)
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  const medals = ['🥇', '🥈', '🥉']
  const current = tabs.find(t => t.id === activeTab)

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ maxWidth: '780px', margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px', textAlign: 'center' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Rankings</p>
          <h1 style={{ fontSize: '36px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', marginBottom: '10px' }}>🏆 Leaderboard</h1>
          <p style={{ fontSize: '14px', color: '#999' }}>Two separate boards — one for full placement drives, one for quick practice</p>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: '4px', background: '#fff', border: '1.5px solid #eee', borderRadius: '14px', padding: '5px', marginBottom: '28px', width: 'fit-content', margin: '0 auto 28px' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '10px 22px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit', border: 'none', transition: 'all 0.15s',
                background: activeTab === t.id ? '#0a0a0a' : 'none',
                color: activeTab === t.id ? '#fff' : '#999'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#999' }}>Loading leaderboard...</p>
        ) : (
          <>
            {/* Podium top 3 */}
            {leaderboard.length >= 3 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '12px', marginBottom: '36px' }}>
                {[
                  { data: leaderboard[1], height: '110px', bg: '#f5f5f0', border: '#e5e5e5', label: '2nd', labelBg: '#999' },
                  { data: leaderboard[0], height: '140px', bg: '#FEF9C3', border: '#FDE68A', label: '1st', labelBg: '#D97706' },
                  { data: leaderboard[2], height: '90px', bg: '#f5f5f0', border: '#e5e5e5', label: '3rd', labelBg: '#B45309' },
                ].map((item, i) => (
                  <div key={i} style={{ textAlign: 'center', flex: i === 1 ? '0 0 170px' : '0 0 140px' }}>
                    <div style={{ background: item.bg, border: `2px solid ${item.border}`, borderRadius: '16px 16px 0 0', padding: '16px 12px', height: item.height, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <div style={{ fontSize: i === 1 ? '36px' : '28px', marginBottom: '8px' }}>{medals[i]}</div>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>
                        {item.data?.name?.charAt(0).toUpperCase()}
                      </div>
                      <p style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '13px', marginBottom: '2px' }}>{item.data?.name}</p>
                      <p style={{ fontWeight: 900, color: item.labelBg, fontSize: i === 1 ? '22px' : '18px', letterSpacing: '-0.5px' }}>{item.data?.bestScore}</p>
                      <p style={{ fontSize: '10px', color: '#999' }}>/ {item.data?.bestTotal} pts</p>
                    </div>
                    <div style={{ background: item.labelBg, borderRadius: '0 0 10px 10px', padding: '6px', color: '#fff', fontWeight: 800, fontSize: '12px' }}>{item.label}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Full table */}
            <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '64px 1fr 110px 100px', background: '#0a0a0a', padding: '13px 20px' }}>
                {['Rank', 'Student', 'Best Score', 'Attempts'].map((h, i) => (
                  <div key={i} style={{ fontSize: '11px', fontWeight: 700, color: '#fff', textAlign: i > 1 ? 'center' : 'left', letterSpacing: '0.3px' }}>{h}</div>
                ))}
              </div>

              {leaderboard.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '56px 24px' }}>
                  <p style={{ fontSize: '48px', marginBottom: '14px' }}>{activeTab === 'placement' ? '🎯' : '📝'}</p>
                  <p style={{ fontWeight: 700, color: '#0a0a0a', marginBottom: '6px' }}>No scores yet on this board</p>
                  <p style={{ fontSize: '13px', color: '#999', marginBottom: '20px' }}>
                    {activeTab === 'placement' ? 'Complete a full placement drive to appear here!' : 'Take the quick quiz to appear here!'}
                  </p>
                  <button
                    onClick={() => navigate(activeTab === 'placement' ? '/tests' : '/quiz')}
                    style={{ background: '#0a0a0a', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '100px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                  >
                    {activeTab === 'placement' ? 'Start Placement Drive' : 'Take Quick Quiz'}
                  </button>
                </div>
              ) : leaderboard.map((entry, i) => {
                const isMe = currentUser?.name === entry.name
                return (
                  <div key={i} style={{
                    display: 'grid', gridTemplateColumns: '64px 1fr 110px 100px',
                    padding: '14px 20px', borderBottom: '1px solid #f5f5f0',
                    background: isMe ? '#f0fdf4' : '#fff',
                    borderLeft: `3px solid ${isMe ? current.accent : 'transparent'}`,
                    alignItems: 'center'
                  }}>
                    <div><div style={{ fontSize: '20px' }}>{medals[i] || `#${i + 1}`}</div></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: isMe ? '#0a0a0a' : '#f5f5f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800, color: isMe ? '#fff' : '#0a0a0a', flexShrink: 0 }}>
                        {entry.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {entry.name}
                          {isMe && <span style={{ fontSize: '10px', background: '#0a0a0a', color: '#fff', padding: '2px 8px', borderRadius: '100px', fontWeight: 700 }}>You</span>}
                        </p>
                        <p style={{ fontSize: '11px', color: '#bbb', marginTop: '1px' }}>{entry.email}</p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontSize: '18px', fontWeight: 900, color: i === 0 ? '#D97706' : i === 1 ? '#6B7280' : i === 2 ? '#B45309' : '#0a0a0a', letterSpacing: '-0.5px' }}>{entry.bestScore}</span>
                      <span style={{ fontSize: '11px', color: '#bbb' }}>/{entry.bestTotal}</span>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '13px', fontWeight: 600, color: '#999' }}>{entry.totalAttempts}</div>
                  </div>
                )
              })}
            </div>

            <div style={{ textAlign: 'center', marginTop: '24px' }}>
              <button
                onClick={() => navigate(activeTab === 'placement' ? '/tests' : '/quiz')}
                style={{ background: '#0a0a0a', color: '#fff', border: 'none', padding: '13px 28px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
                onMouseEnter={e => e.target.style.background = current.accent}
                onMouseLeave={e => e.target.style.background = '#0a0a0a'}
              >
                {activeTab === 'placement' ? '🎯 Start a Placement Drive' : '📝 Take Quick Quiz to Improve Rank'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}