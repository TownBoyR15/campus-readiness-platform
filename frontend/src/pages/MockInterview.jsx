import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const interviewTypes = [
  { id: 'hr', label: 'HR Round', icon: '🤝', desc: 'Strengths, weaknesses, teamwork, motivation and career goals', accent: '#16A34A', bg: '#DCFCE7' },
  { id: 'technical', label: 'Technical Round', icon: '💻', desc: 'CS fundamentals, problem solving and your projects', accent: '#6366F1', bg: '#EDE9FE' },
  { id: 'behavioral', label: 'Behavioral Round', icon: '🎭', desc: 'Situational questions on conflict, leadership and failure', accent: '#F59E0B', bg: '#FEF9C3' },
]

const domainOptions = ['None specific', 'Software Development', 'IoT', 'Cyber Security', 'Blockchain', 'Cloud Computing', 'AI / ML']

export default function MockInterview() {
  const [stage, setStage] = useState('setup') // setup | interview | feedback
  const [type, setType] = useState('hr')
  const [domain, setDomain] = useState('None specific')
  const [numQuestions, setNumQuestions] = useState(5)
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [questionCount, setQuestionCount] = useState(0)
  const [interviewDone, setInterviewDone] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(true)

  const bottomRef = useRef(null)
  const recognitionRef = useRef(null)
  const selectedMeta = interviewTypes.find(t => t.id === type)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  // Setup speech recognition (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { setSpeechSupported(false); return }
    const recog = new SpeechRecognition()
    recog.continuous = false
    recog.interimResults = false
    recog.lang = 'en-IN'
    recog.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setInput(prev => (prev ? prev + ' ' : '') + transcript)
    }
    recog.onend = () => setListening(false)
    recog.onerror = () => setListening(false)
    recognitionRef.current = recog
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (listening) { recognitionRef.current.stop(); setListening(false) }
    else { recognitionRef.current.start(); setListening(true) }
  }

  const speak = (text) => {
    if (!voiceEnabled || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = 1
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  }

  const startInterview = async () => {
    setStage('interview')
    setMessages([])
    setQuestionCount(0)
    setInterviewDone(false)
    setFeedback(null)
    await fetchNext([])
  }

  const fetchNext = async (history) => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/interview/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type, domain: domain === 'None specific' ? null : domain, messages: history, questionCount: numQuestions })
      })
      const data = await res.json()
      const reply = data.reply || 'Sorry, something went wrong.'
      setMessages(prev => [...prev, { role: 'assistant', text: reply }])
      setQuestionCount(prev => prev + 1)
      speak(reply)

      if (reply.includes('That concludes our interview')) {
        setInterviewDone(true)
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Connection error. Please try again.' }])
    }
    setLoading(false)
  }

  const sendAnswer = async () => {
    const answer = input.trim()
    if (!answer || loading) return
    setInput('')
    const updated = [...messages, { role: 'user', text: answer }]
    setMessages(updated)
    await fetchNext(updated)
  }

  const getFeedback = async () => {
    setFeedbackLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/interview/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type, domain: domain === 'None specific' ? null : domain, messages, action: 'feedback' })
      })
      const data = await res.json()
      try {
        const parsed = JSON.parse(data.reply)
        setFeedback(parsed)
      } catch {
        setFeedback({ communication: 6, confidence: 6, technical: 6, strengths: ['Good effort'], improvements: ['Try again for detailed feedback'], overallVerdict: data.reply || 'Could not parse feedback.', recommendation: 'Needs Practice' })
      }
      setStage('feedback')
    } catch (err) {
      console.error(err)
    }
    setFeedbackLoading(false)
  }

  const resetAll = () => {
    setStage('setup')
    setMessages([])
    setQuestionCount(0)
    setInterviewDone(false)
    setFeedback(null)
    setInput('')
  }

  const scoreColor = (n) => n >= 7 ? '#16A34A' : n >= 4 ? '#F59E0B' : '#EF4444'

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />

      {/* SETUP STAGE */}
      {stage === 'setup' && (
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ marginBottom: '32px' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>New feature</p>
            <h1 style={{ fontSize: '32px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', marginBottom: '10px' }}>🎤 AI Mock Interview</h1>
            <p style={{ fontSize: '14px', color: '#999' }}>Practice with a real AI interviewer — talk or type your answers and get instant feedback</p>
          </div>

          {/* Type selection */}
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '12px' }}>Choose interview round</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '28px' }}>
            {interviewTypes.map(t => (
              <div key={t.id} onClick={() => setType(t.id)}
                style={{ background: type === t.id ? t.bg : '#fff', border: `1.5px solid ${type === t.id ? t.accent : '#eee'}`, borderRadius: '18px', padding: '20px', cursor: 'pointer', transition: 'all 0.15s' }}
              >
                <div style={{ fontSize: '26px', marginBottom: '10px' }}>{t.icon}</div>
                <p style={{ fontSize: '14px', fontWeight: 800, color: '#0a0a0a', marginBottom: '6px' }}>{t.label}</p>
                <p style={{ fontSize: '11px', color: '#888', lineHeight: 1.5 }}>{t.desc}</p>
              </div>
            ))}
          </div>

          {/* Domain + question count */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>Focus domain (optional)</p>
              <select value={domain} onChange={e => setDomain(e.target.value)}
                style={{ width: '100%', border: '1.5px solid #eee', borderRadius: '12px', padding: '12px 14px', fontSize: '13px', fontFamily: 'inherit', color: '#0a0a0a', background: '#fff', outline: 'none' }}>
                {domainOptions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '8px' }}>Number of questions</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[3, 5, 7].map(n => (
                  <button key={n} onClick={() => setNumQuestions(n)}
                    style={{ flex: 1, padding: '12px', borderRadius: '12px', border: `1.5px solid ${numQuestions === n ? '#0a0a0a' : '#eee'}`, background: numQuestions === n ? '#0a0a0a' : '#fff', color: numQuestions === n ? '#fff' : '#555', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Voice toggle */}
          <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '18px 20px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a' }}>🔊 AI voice narration</p>
              <p style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>Hear the interviewer speak questions aloud</p>
            </div>
            <button onClick={() => setVoiceEnabled(!voiceEnabled)}
              style={{ width: '46px', height: '26px', borderRadius: '100px', border: 'none', background: voiceEnabled ? '#16A34A' : '#eee', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', left: voiceEnabled ? '23px' : '3px', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
            </button>
          </div>

          {!speechSupported && (
            <p style={{ fontSize: '12px', color: '#F59E0B', marginBottom: '16px', textAlign: 'center' }}>
              🎙️ Voice input not supported in this browser — you can still type your answers. Chrome is recommended.
            </p>
          )}

          <button onClick={startInterview}
            style={{ width: '100%', background: '#0a0a0a', color: '#fff', border: 'none', padding: '16px', borderRadius: '100px', fontSize: '15px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => e.target.style.background = '#16A34A'}
            onMouseLeave={e => e.target.style.background = '#0a0a0a'}
          >
            🎬 Start Mock Interview
          </button>
        </div>
      )}

      {/* INTERVIEW STAGE */}
      {stage === 'interview' && (
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '32px 24px' }}>

          {/* Header */}
          <div style={{ background: '#0a0a0a', borderRadius: '18px', padding: '18px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '38px', height: '38px', background: selectedMeta.bg, borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>{selectedMeta.icon}</div>
              <div>
                <p style={{ fontSize: '14px', fontWeight: 800, color: '#fff' }}>{selectedMeta.label} Interview</p>
                <p style={{ fontSize: '11px', color: '#555' }}>Question {Math.min(questionCount, numQuestions)} of {numQuestions}</p>
              </div>
            </div>
            {voiceEnabled && <span style={{ fontSize: '11px', color: '#16A34A', fontWeight: 700 }}>🔊 Voice on</span>}
          </div>

          {/* Chat */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px', minHeight: '300px' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', gap: '10px' }}>
                {msg.role === 'assistant' && (
                  <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>🎤</div>
                )}
                <div style={{ maxWidth: '75%', padding: '13px 16px', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px', background: msg.role === 'user' ? '#0a0a0a' : '#fff', border: msg.role === 'user' ? 'none' : '1.5px solid #eee', fontSize: '14px', lineHeight: 1.7, color: msg.role === 'user' ? '#fff' : '#0a0a0a' }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🎤</div>
                <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '18px 18px 18px 4px', padding: '13px 16px', display: 'flex', gap: '4px', alignItems: 'center' }}>
                  {[0, 1, 2].map(j => <div key={j} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#bbb', animation: 'pulse 1.2s ease-in-out infinite', animationDelay: `${j * 0.2}s` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input or Finish */}
          {!interviewDone ? (
            <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '10px 10px 10px 16px', display: 'flex', gap: '8px', alignItems: 'center', position: 'sticky', bottom: '24px' }}>
              <input
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !loading) sendAnswer() }}
                placeholder={listening ? '🎙️ Listening...' : 'Type or speak your answer...'}
                style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontSize: '14px', color: '#0a0a0a', fontFamily: 'inherit' }}
              />
              {speechSupported && (
                <button onClick={toggleListening}
                  style={{ width: '38px', height: '38px', borderRadius: '11px', border: 'none', background: listening ? '#EF4444' : '#f5f5f0', color: listening ? '#fff' : '#555', cursor: 'pointer', fontSize: '16px', flexShrink: 0, transition: 'all 0.15s' }}>
                  🎙️
                </button>
              )}
              <button onClick={sendAnswer} disabled={!input.trim() || loading}
                style={{ background: input.trim() && !loading ? '#0a0a0a' : '#f5f5f0', color: input.trim() && !loading ? '#fff' : '#bbb', border: 'none', width: '38px', height: '38px', borderRadius: '11px', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', fontSize: '16px', flexShrink: 0 }}>
                →
              </button>
            </div>
          ) : (
            <button onClick={getFeedback} disabled={feedbackLoading}
              style={{ width: '100%', background: '#16A34A', color: '#fff', border: 'none', padding: '16px', borderRadius: '100px', fontSize: '15px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
              {feedbackLoading ? 'Analyzing your interview...' : '📊 Get My Feedback Report →'}
            </button>
          )}
        </div>
      )}

      {/* FEEDBACK STAGE */}
      {stage === 'feedback' && feedback && (
        <div style={{ maxWidth: '680px', margin: '0 auto', padding: '32px 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{ fontSize: '56px', marginBottom: '12px' }}>{feedback.recommendation === 'Ready' ? '🏆' : feedback.recommendation === 'Needs Practice' ? '📈' : '📚'}</div>
            <h1 style={{ fontSize: '26px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.6px', marginBottom: '8px' }}>Interview Feedback Report</h1>
            <span style={{ display: 'inline-block', fontSize: '13px', fontWeight: 700, padding: '6px 18px', borderRadius: '100px', background: feedback.recommendation === 'Ready' ? '#DCFCE7' : feedback.recommendation === 'Needs Practice' ? '#FEF9C3' : '#FEE2E2', color: feedback.recommendation === 'Ready' ? '#15803D' : feedback.recommendation === 'Needs Practice' ? '#92400E' : '#DC2626' }}>
              {feedback.recommendation}
            </span>
          </div>

          {/* Scores */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '20px' }}>
            {[
              { label: 'Communication', value: feedback.communication },
              { label: 'Confidence', value: feedback.confidence },
              { label: 'Technical', value: feedback.technical },
            ].map((s, i) => (
              <div key={i} style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '18px', padding: '20px', textAlign: 'center' }}>
                <p style={{ fontSize: '28px', fontWeight: 900, color: scoreColor(s.value), letterSpacing: '-1px' }}>{s.value}<span style={{ fontSize: '14px', color: '#bbb' }}>/10</span></p>
                <p style={{ fontSize: '11px', color: '#888', marginTop: '6px', fontWeight: 600 }}>{s.label}</p>
                <div style={{ height: '5px', background: '#f5f5f0', borderRadius: '100px', marginTop: '10px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${s.value * 10}%`, background: scoreColor(s.value), borderRadius: '100px' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Strengths / Improvements */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
            <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '20px' }}>
              <p style={{ fontSize: '13px', fontWeight: 800, color: '#15803D', marginBottom: '12px' }}>✅ Strengths</p>
              {(feedback.strengths || []).map((s, i) => (
                <p key={i} style={{ fontSize: '12px', color: '#555', marginBottom: '8px', lineHeight: 1.6 }}>• {s}</p>
              ))}
            </div>
            <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '20px' }}>
              <p style={{ fontSize: '13px', fontWeight: 800, color: '#DC2626', marginBottom: '12px' }}>📌 Areas to Improve</p>
              {(feedback.improvements || []).map((s, i) => (
                <p key={i} style={{ fontSize: '12px', color: '#555', marginBottom: '8px', lineHeight: 1.6 }}>• {s}</p>
              ))}
            </div>
          </div>

          {/* Verdict */}
          <div style={{ background: '#0a0a0a', borderRadius: '16px', padding: '22px 24px', marginBottom: '24px' }}>
            <p style={{ fontSize: '13px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>💬 Overall Summary</p>
            <p style={{ fontSize: '13px', color: '#999', lineHeight: 1.7 }}>{feedback.overallVerdict}</p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={resetAll} style={{ flex: 1, background: '#0a0a0a', color: '#fff', border: 'none', padding: '14px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              🔁 Practice Again
            </button>
            <button onClick={() => window.location.href = '/dashboard'} style={{ flex: 1, background: '#f5f5f0', color: '#0a0a0a', border: '1.5px solid #eee', padding: '14px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              Dashboard
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes pulse{0%,100%{opacity:0.4;transform:scale(0.8)}50%{opacity:1;transform:scale(1)}}`}</style>
    </div>
  )
}