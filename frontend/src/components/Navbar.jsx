import { useNavigate, useLocation } from 'react-router-dom'
import { safeLogout } from '../utils/security'

export default function Navbar({ userName }) {
  const navigate = useNavigate()
  const location = useLocation()

  const links = [
    { path: '/dashboard',   label: 'Home'    },
    { path: '/tests',       label: 'Tests'   },
    { path: '/domains',     label: 'Domains' },
    { path: '/leaderboard', label: 'Ranks'   },
    { path: '/chat',        label: 'AI Chat' },
  ]

  return (
    <nav style={{ background: '#fff', padding: '0 40px', height: '68px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 }}>
      <div onClick={() => navigate('/dashboard')} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1.5L14.5 4.7V11.3L9 16.5L3.5 11.3V4.7L9 1.5Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round"/><circle cx="9" cy="9" r="2.5" fill="white" opacity="0.9"/></svg>
        </div>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.5px', lineHeight: 1.1 }}>Campus Readiness</div>
          <div style={{ fontSize: '10px', fontWeight: 500, color: '#888', marginTop: '1px' }}>TnP-AMCAT Platform</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '4px' }}>
        {links.map(link => {
          const active = location.pathname === link.path
          return (
            <button key={link.path} onClick={() => navigate(link.path)}
              style={{ fontSize: '13px', fontWeight: active ? 700 : 500, color: active ? '#0a0a0a' : '#555', background: active ? '#f5f5f0' : 'none', border: 'none', padding: '7px 14px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
              onMouseEnter={e => { if (!active) { e.target.style.color = '#0a0a0a'; e.target.style.background = '#f5f5f0' } }}
              onMouseLeave={e => { if (!active) { e.target.style.color = '#555'; e.target.style.background = 'none' } }}
            >
              {link.label}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {userName && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f5f5f0', border: '1px solid #eee', borderRadius: '100px', padding: '4px 14px 4px 4px' }}>
            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: 700 }}>
              {userName.charAt(0).toUpperCase()}
            </div>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#0a0a0a' }}>{userName}</span>
          </div>
        )}
        <button onClick={() => safeLogout(navigate)}
          style={{ fontSize: '13px', fontWeight: 700, color: '#fff', background: '#0a0a0a', border: 'none', padding: '9px 20px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => e.target.style.background = '#16A34A'}
          onMouseLeave={e => e.target.style.background = '#0a0a0a'}
        >
          Logout
        </button>
      </div>
    </nav>
  )
}