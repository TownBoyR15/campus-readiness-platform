import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const testDetails = {
  aptitude:  { title: 'Aptitude Test',       icon: '🧮', questions: 20, time: 25, accent: '#16A34A', bg: '#DCFCE7', rules: ['Test consists of 20 multiple choice questions', 'Total time allowed is 25 minutes', 'Each correct answer carries 1 mark', 'There is no negative marking', 'You can navigate between questions using the sidebar', 'Once time is up the test will auto submit', 'Do not switch tabs or minimize the window', 'Keep your camera and microphone on throughout the test', 'Switching tabs 3 times will auto submit your test', 'Make sure you are in a quiet well lit environment'] },
  technical: { title: 'Technical MCQ Test', icon: '💻', questions: 20, time: 25, accent: '#6366F1', bg: '#EDE9FE', rules: ['Test consists of 20 technical MCQ questions', 'Topics include DSA, DBMS, OS, CN and OOP', 'Total time allowed is 25 minutes', 'Each correct answer carries 1 mark', 'There is no negative marking', 'Do not switch tabs or minimize the window', 'Keep your camera and microphone on throughout the test', 'Switching tabs 3 times will auto submit your test'] },
  coding:    { title: 'Coding Test',         icon: '⌨️', questions: 5,  time: 45, accent: '#F59E0B', bg: '#FEF9C3', rules: ['Test consists of 5 coding problems', 'Total time allowed is 45 minutes', 'You can write code in Python, Java or C++', 'Read each problem carefully before coding', 'Do not switch tabs or minimize the window', 'Keep your camera and microphone on throughout the test', 'Switching tabs 3 times will auto submit your test'] },
  hr:        { title: 'HR Test',             icon: '🤝', questions: 15, time: 20, accent: '#10B981', bg: '#D1FAE5', rules: ['Test consists of 15 situational questions', 'Total time allowed is 20 minutes', 'Choose the best answer for each situation', 'There are no right or wrong answers', 'Answer honestly based on your personality', 'Do not switch tabs or minimize the window', 'Keep your camera and microphone on throughout the test'] },
  verbal:    { title: 'Verbal English Test', icon: '📖', questions: 20, time: 20, accent: '#EC4899', bg: '#FCE7F3', rules: ['Test consists of 20 English language questions', 'Topics include grammar, vocabulary and comprehension', 'Total time allowed is 20 minutes', 'Each correct answer carries 1 mark', 'There is no negative marking', 'Do not switch tabs or minimize the window', 'Keep your camera and microphone on throughout the test', 'Switching tabs 3 times will auto submit your test'] },
}

export default function Guidelines() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const test = testDetails[testId]
  const [cameraReady, setCameraReady] = useState(false)
  const [micReady, setMicReady] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [permError, setPermError] = useState('')
  const [requesting, setRequesting] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => { if (!test) navigate('/tests') }, [test])

  const requestPermissions = async () => {
    setRequesting(true)
    setPermError('')
    try {
      if (window._proctorStream) {
        window._proctorStream.getTracks().forEach(t => t.stop())
        window._proctorStream = null
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: true
      })
      window._proctorStream = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setCameraReady(true)
      setMicReady(true)
    } catch (err) {
      if (err.name === 'NotAllowedError') setPermError('Permission denied. Please click Allow when browser asks.')
      else if (err.name === 'NotFoundError') setPermError('No camera or microphone found. Please connect a device.')
      else setPermError('Could not access camera. Please try again.')
      setCameraReady(false)
      setMicReady(false)
    }
    setRequesting(false)
  }

  const handleStart = () => {
    if (!cameraReady || !micReady) { setPermError('Please enable camera and microphone first.'); return }
    if (!agreed) { setPermError('Please agree to the guidelines first.'); return }
    navigate(`/test/${testId}`)
  }

  if (!test) return null
  const canStart = cameraReady && micReady && agreed

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Top bar */}
      <div style={{ background: '#0a0a0a', padding: '0 32px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '38px', height: '38px', background: test.bg, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
            {test.icon}
          </div>
          <div>
            <p style={{ fontSize: '15px', fontWeight: 800, color: '#fff', letterSpacing: '-0.3px' }}>{test.title}</p>
            <p style={{ fontSize: '12px', color: '#555' }}>{test.questions} questions · {test.time} minutes</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/tests')}
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', padding: '8px 18px', borderRadius: '100px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.15)'}
          onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.08)'}
        >
          ← Change Test
        </button>
      </div>

      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '36px 24px' }}>

        {/* Placement drive progress banner */}
        {(() => {
          let queue = null, idx = 0
          try {
            const raw = localStorage.getItem('placementQueue')
            if (raw) { queue = JSON.parse(raw); idx = parseInt(localStorage.getItem('placementIndex') || '0', 10) }
          } catch (e) {}
          if (!queue) return null
          return (
            <div style={{ background: '#0a0a0a', borderRadius: '14px', padding: '12px 18px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff' }}>📋 Placement Drive — Round {idx + 1} of {queue.length}</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {queue.map((_, i) => (
                  <div key={i} style={{ width: '18px', height: '5px', borderRadius: '3px', background: i <= idx ? '#16A34A' : 'rgba(255,255,255,0.15)' }} />
                ))}
              </div>
            </div>
          )
        })()}

        {/* Guidelines card */}
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', padding: '28px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0a0a0a', marginBottom: '22px', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.3px' }}>
            📋 Test Guidelines
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {test.rules.map((rule, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '7px', background: i === 6 ? '#FEF2F2' : '#f5f5f0', border: `1px solid ${i === 6 ? '#FECACA' : '#ebebeb'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800, color: i === 6 ? '#DC2626' : '#999', flexShrink: 0, marginTop: '1px' }}>
                  {i + 1}
                </div>
                <p style={{ fontSize: '14px', color: i === 6 ? '#DC2626' : '#555', lineHeight: 1.65, fontWeight: i === 6 ? 600 : 400 }}>{rule}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Camera card */}
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', padding: '28px', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 800, color: '#0a0a0a', marginBottom: '20px', letterSpacing: '-0.3px' }}>
            🔐 Enable Camera & Microphone
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            {[
              { label: 'Camera', icon: '📷', ready: cameraReady },
              { label: 'Microphone', icon: '🎤', ready: micReady },
            ].map((item, i) => (
              <div key={i} style={{ border: `1.5px solid ${item.ready ? '#0a0a0a' : '#ebebeb'}`, borderRadius: '14px', padding: '18px', background: item.ready ? '#f5f5f0' : '#fff', transition: 'all 0.2s', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '8px' }}>{item.icon}</div>
                <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a', marginBottom: '4px' }}>{item.label}</p>
                <p style={{ fontSize: '12px', fontWeight: 700, color: item.ready ? '#16A34A' : '#DC2626' }}>
                  {item.ready ? '✅ Ready' : '❌ Not enabled'}
                </p>
              </div>
            ))}
          </div>

          {cameraReady && (
            <div style={{ borderRadius: '14px', overflow: 'hidden', background: '#000', marginBottom: '14px', border: '1.5px solid #ebebeb' }}>
              <video
                ref={videoRef} autoPlay muted playsInline
                onLoadedMetadata={e => e.target.play()}
                style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }}
              />
            </div>
          )}

          {!cameraReady ? (
            <button
              onClick={requestPermissions} disabled={requesting}
              style={{ width: '100%', background: requesting ? '#f5f5f0' : '#0a0a0a', color: requesting ? '#bbb' : '#fff', border: 'none', padding: '13px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: requesting ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
              onMouseEnter={e => { if (!requesting) e.target.style.background = '#16A34A' }}
              onMouseLeave={e => { if (!requesting) e.target.style.background = '#0a0a0a' }}
            >
              {requesting ? 'Requesting access...' : '🔓 Enable Camera & Microphone'}
            </button>
          ) : (
            <div style={{ background: '#f5f5f0', border: '1.5px solid #ebebeb', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px' }}>✅</span>
              <p style={{ fontSize: '13px', fontWeight: 600, color: '#0a0a0a' }}>Camera and microphone are active and ready</p>
            </div>
          )}

          {permError && (
            <p style={{ fontSize: '13px', color: '#DC2626', marginTop: '12px', textAlign: 'center', fontWeight: 500 }}>{permError}</p>
          )}
        </div>

        {/* Agreement */}
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '20px', padding: '24px', marginBottom: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
              style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#0a0a0a', flexShrink: 0, cursor: 'pointer' }}
            />
            <span style={{ fontSize: '14px', color: '#555', lineHeight: 1.7 }}>
              I have read and understood all the guidelines. I agree that switching tabs, opening other windows, or any form of cheating will result in automatic submission of my test. I confirm that I am taking this test in a fair manner.
            </span>
          </label>
        </div>

        {/* Start button */}
        <button
          onClick={handleStart}
          style={{
            width: '100%', padding: '18px',
            background: canStart ? '#0a0a0a' : '#f5f5f0',
            color: canStart ? '#fff' : '#bbb',
            border: 'none', borderRadius: '100px',
            fontSize: '16px', fontWeight: 800,
            cursor: canStart ? 'pointer' : 'not-allowed',
            fontFamily: 'inherit', transition: 'all 0.2s',
            letterSpacing: '-0.3px'
          }}
          onMouseEnter={e => { if (canStart) e.target.style.background = '#16A34A' }}
          onMouseLeave={e => { if (canStart) e.target.style.background = '#0a0a0a' }}
        >
          {canStart ? `🚀 Start ${test.title}` : '⚠️ Complete all steps above to start'}
        </button>

      </div>
    </div>
  )
}