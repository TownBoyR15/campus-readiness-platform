import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Quiz() {
  const [questions, setQuestions] = useState([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [timeLeft, setTimeLeft] = useState(600)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { fetchQuestions() }, [])

  useEffect(() => {
    if (submitted || loading || questions.length === 0) return
    if (timeLeft === 0) { handleSubmit(answers); return }
    const timer = setInterval(() => setTimeLeft(p => p - 1), 1000)
    return () => clearInterval(timer)
  }, [timeLeft, submitted, loading, questions])

  const fetchQuestions = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/quiz/questions', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (!res.ok || !Array.isArray(data) || data.length === 0) { setError('No questions found. Ask admin to add questions.'); setLoading(false); return }
      setQuestions(data)
    } catch { setError('Cannot connect to server.') }
    setLoading(false)
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  const handleNext = () => {
    const updated = [...answers, { selected, correct: questions[current].answer }]
    setAnswers(updated)
    setSelected(null)
    if (current + 1 < questions.length) setCurrent(current + 1)
    else handleSubmit(updated)
  }

  const handleSubmit = async (finalAnswers) => {
    setSubmitting(true)
    const correct = finalAnswers.filter(a => a.selected === a.correct).length
    setScore(correct)
    setSubmitted(true)
    try {
      const token = localStorage.getItem('token')
      await fetch('http://localhost:5000/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ score: correct, totalQuestions: questions.length, timeTaken: 600 - timeLeft, testType: 'quiz' })
      })
    } catch (err) { console.error(err) }
    setSubmitting(false)
  }

  const timerRed = timeLeft < 120
  const progress = questions.length > 0 ? ((current) / questions.length) * 100 : 0

  const center = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }

  if (loading) return (
    <div style={center}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>⏳</div>
        <p style={{ color: '#999', fontSize: '15px' }}>Loading questions...</p>
      </div>
    </div>
  )

  if (error) return (
    <div style={center}>
      <div style={{ textAlign: 'center', background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', padding: '48px', maxWidth: '420px' }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>❌</div>
        <p style={{ color: '#0a0a0a', fontWeight: 700, marginBottom: '8px' }}>Oops!</p>
        <p style={{ color: '#999', fontSize: '14px', marginBottom: '24px' }}>{error}</p>
        <button onClick={fetchQuestions} style={{ background: '#0a0a0a', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          Try Again
        </button>
      </div>
    </div>
  )

  if (submitted) {
    const pct = Math.round((score / questions.length) * 100)
    const result = pct >= 80 ? { emoji: '🏆', msg: 'Excellent! Placement ready!', accent: '#16A34A', bg: '#DCFCE7' }
      : pct >= 60 ? { emoji: '🎯', msg: 'Good job! Keep practicing!', accent: '#3B82F6', bg: '#DBEAFE' }
      : { emoji: '📚', msg: 'Keep going! Practice makes perfect!', accent: '#F59E0B', bg: '#FEF9C3' }

    return (
      <div style={center}>
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '24px', padding: '48px', width: '100%', maxWidth: '460px', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>{result.emoji}</div>
          <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.5px', marginBottom: '24px' }}>Quiz Completed!</h2>
          <div style={{ background: result.bg, border: `1.5px solid ${result.accent}30`, borderRadius: '16px', padding: '28px', marginBottom: '24px' }}>
            <p style={{ fontSize: '56px', fontWeight: 900, color: result.accent, letterSpacing: '-2px', lineHeight: 1 }}>{score}/{questions.length}</p>
            <p style={{ color: result.accent, fontSize: '14px', marginTop: '6px', fontWeight: 600 }}>{pct}% Score</p>
          </div>
          <p style={{ fontWeight: 700, fontSize: '14px', color: result.accent, marginBottom: '24px' }}>{result.msg}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '28px' }}>
            <div style={{ background: '#f5f5f0', border: '1px solid #ebebeb', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '11px', color: '#bbb', marginBottom: '4px' }}>Time Taken</p>
              <p style={{ fontWeight: 800, color: '#0a0a0a', fontSize: '15px' }}>{formatTime(600 - timeLeft)}</p>
            </div>
            <div style={{ background: '#f5f5f0', border: '1px solid #ebebeb', borderRadius: '12px', padding: '14px' }}>
              <p style={{ fontSize: '11px', color: '#bbb', marginBottom: '4px' }}>Correct</p>
              <p style={{ fontWeight: 800, color: '#16A34A', fontSize: '15px' }}>{score} answers</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => navigate('/dashboard')} style={{ flex: 1, background: '#0a0a0a', color: '#fff', border: 'none', padding: '13px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
              onMouseEnter={e => e.target.style.background = '#16A34A'}
              onMouseLeave={e => e.target.style.background = '#0a0a0a'}
            >
              Dashboard
            </button>
            <button onClick={() => { setCurrent(0); setSelected(null); setAnswers([]); setTimeLeft(600); setSubmitted(false); setScore(0); setLoading(true); fetchQuestions() }}
              style={{ flex: 1, background: '#f5f5f0', color: '#0a0a0a', border: '1.5px solid #ebebeb', padding: '13px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const q = questions[current]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Header */}
      <div style={{ background: '#0a0a0a', padding: '0 28px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => navigate('/dashboard')} style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>
            ← Exit
          </button>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>📝 Quick Quiz</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: '#555' }}>Q {current + 1} / {questions.length}</span>
          <span style={{ fontSize: '14px', fontWeight: 800, color: timerRed ? '#FCA5A5' : '#fff', background: timerRed ? 'rgba(220,38,38,0.15)' : 'rgba(255,255,255,0.08)', border: `1px solid ${timerRed ? 'rgba(220,38,38,0.3)' : 'rgba(255,255,255,0.12)'}`, padding: '5px 14px', borderRadius: '100px' }}>
            ⏱ {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '3px', background: '#ebebeb' }}>
        <div style={{ height: '100%', background: '#0a0a0a', width: `${progress}%`, transition: 'width 0.4s' }} />
      </div>

      {/* Question */}
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '36px 24px' }}>
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', padding: '32px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {q.category || 'Aptitude'}
            </span>
            <span style={{ fontSize: '11px', color: '#bbb' }}>· Question {current + 1}</span>
          </div>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0a0a0a', lineHeight: 1.6, marginBottom: '28px', letterSpacing: '-0.2px' }}>
            {q.question}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {q.options?.map((option, i) => {
              const isSelected = selected === option
              return (
                <button
                  key={i} onClick={() => setSelected(option)}
                  style={{
                    width: '100%', textAlign: 'left',
                    padding: '14px 18px', borderRadius: '14px',
                    border: `1.5px solid ${isSelected ? '#0a0a0a' : '#ebebeb'}`,
                    background: isSelected ? '#0a0a0a' : '#fff',
                    color: isSelected ? '#fff' : '#555',
                    fontSize: '14px', fontWeight: isSelected ? 600 : 500,
                    cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', gap: '14px'
                  }}
                  onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.borderColor = '#0a0a0a'; e.currentTarget.style.background = '#f5f5f0' }}}
                  onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.borderColor = '#ebebeb'; e.currentTarget.style.background = '#fff' }}}
                >
                  <span style={{ width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0, background: isSelected ? 'rgba(255,255,255,0.15)' : '#f5f5f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800, color: isSelected ? '#fff' : '#999' }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              )
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#bbb' }}>{questions.length - current - 1} questions remaining</span>
          <button
            onClick={handleNext} disabled={!selected || submitting}
            style={{ background: selected ? '#0a0a0a' : '#f5f5f0', color: selected ? '#fff' : '#bbb', border: 'none', padding: '13px 28px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: selected ? 'pointer' : 'not-allowed', fontFamily: 'inherit', transition: 'all 0.15s' }}
            onMouseEnter={e => { if (selected) e.target.style.background = '#16A34A' }}
            onMouseLeave={e => { if (selected) e.target.style.background = '#0a0a0a' }}
          >
            {current + 1 === questions.length ? 'Submit Quiz ✓' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  )
}