import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/Navbar'

const suggestions = [
  'What career should I choose with a 8/10 score?',
  'How do I prepare for TCS NQT?',
  'What skills do I need for a software engineering job?',
  'Give me tips to crack the HR interview round',
  'What certifications should I do for cloud computing?',
  'How do I improve my aptitude test score?',
]

function getUserInitial() {
  try {
    const raw = localStorage.getItem('user')
    if (!raw) return 'U'
    const parsed = JSON.parse(raw)
    return parsed?.name ? parsed.name.charAt(0).toUpperCase() : 'U'
  } catch {
    return 'U'
  }
}

export default function CareerChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! I am your AI career advisor. Ask me anything about placement preparation, career paths, resume tips or interview strategies.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [limit, setLimit] = useState(null)
  const [pageError, setPageError] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const fetchLimit = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return
        const res = await fetch('http://localhost:5000/api/chat/limit', {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (!res.ok) return
        const data = await res.json()
        setLimit(data)
      } catch (err) {
        console.error('Limit fetch failed:', err)
      }
    }
    fetchLimit()
  }, [])

  const sendMessage = async (text) => {
    const msg = (text || input).trim()
    if (!msg) return
    setInput('')
    setPageError('')
    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setMessages(prev => [...prev, { role: 'assistant', text: 'You are not logged in. Please log in again.' }])
        setLoading(false)
        return
      }

      const res = await fetch('http://localhost:5000/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: msg })
      })

      let data = {}
      try { data = await res.json() } catch { data = {} }

      if (!res.ok) {
        setMessages(prev => [...prev, { role: 'assistant', text: data.message || `Server error (${res.status}). Please check backend logs.` }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', text: data.reply || data.message || 'No response received.' }])
      }
    } catch (err) {
      console.error('Chat send error:', err)
      setMessages(prev => [...prev, { role: 'assistant', text: 'Cannot connect to server. Make sure backend is running on port 5000.' }])
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <div style={{ maxWidth: '780px', margin: '0 auto', padding: '32px 24px', flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>

        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>AI powered</p>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.8px', marginBottom: '6px' }}>🤖 AI Career Chat</h1>
          <p style={{ fontSize: '14px', color: '#888' }}>Powered by Claude AI — ask anything about placements and careers</p>
        </div>

        {pageError && (
          <div style={{ background: '#fff5f5', border: '1.5px solid #fecaca', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>
            {pageError}
          </div>
        )}

        {/* Limit banner */}
        {limit && (
          <div style={{ background: limit.remaining === 0 ? '#fff5f5' : '#fff', border: `1.5px solid ${limit.remaining === 0 ? '#fecaca' : '#eee'}`, borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span style={{ color: limit.remaining === 0 ? '#dc2626' : '#555', fontWeight: 500 }}>
              {limit.remaining === 0 ? '⚠️ Daily limit reached. Come back tomorrow!' : `💬 ${limit.remaining} messages remaining today`}
            </span>
            <span style={{ fontSize: '11px', color: '#bbb', fontWeight: 600 }}>Resets daily</span>
          </div>
        )}

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div style={{ marginBottom: '20px' }}>
            <p style={{ fontSize: '12px', fontWeight: 600, color: '#bbb', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Try asking</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)} style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '100px', padding: '8px 16px', fontSize: '12px', fontWeight: 600, color: '#555', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.target.style.borderColor = '#0a0a0a'; e.target.style.color = '#0a0a0a' }}
                  onMouseLeave={e => { e.target.style.borderColor = '#eee'; e.target.style.color = '#555' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px', minHeight: '300px' }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '10px', alignItems: 'flex-start' }}>
              {msg.role === 'assistant' && (
                <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0, marginTop: '2px' }}>🤖</div>
              )}
              <div style={{
                maxWidth: '75%', padding: '13px 16px', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: msg.role === 'user' ? '#0a0a0a' : '#fff',
                border: msg.role === 'user' ? 'none' : '1.5px solid #eee',
                fontSize: '14px', lineHeight: 1.7,
                color: msg.role === 'user' ? '#fff' : '#0a0a0a',
                fontWeight: 400, wordBreak: 'break-word'
              }}>
                {msg.text}
              </div>
              {msg.role === 'user' && (
                <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 800, color: '#fff', flexShrink: 0, marginTop: '2px' }}>
                  {getUserInitial()}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>🤖</div>
              <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '18px 18px 18px 4px', padding: '13px 16px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                {[0, 1, 2].map(j => (
                  <div key={j} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#bbb', animation: 'pulse 1.2s ease-in-out infinite', animationDelay: `${j * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '10px 10px 10px 16px', display: 'flex', gap: '10px', alignItems: 'center', position: 'sticky', bottom: '24px' }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !loading) sendMessage() }}
            placeholder="Ask anything about careers and placements..."
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '14px', color: '#0a0a0a', fontFamily: 'inherit' }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{ background: input.trim() && !loading ? '#0a0a0a' : '#f5f5f0', color: input.trim() && !loading ? '#fff' : '#bbb', border: 'none', width: '38px', height: '38px', borderRadius: '11px', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', fontFamily: 'inherit', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}
          >
            →
          </button>
        </div>
      </div>

      <style>{`@keyframes pulse{0%,100%{opacity:0.4;transform:scale(0.8)}50%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  )
}