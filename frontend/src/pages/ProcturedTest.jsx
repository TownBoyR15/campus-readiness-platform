import { useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

const testQuestions = {
  aptitude: [
    { q: 'A train 120m long crosses a pole in 6 seconds. What is its speed in km/hr?', options: ['60 km/hr', '72 km/hr', '80 km/hr', '90 km/hr'], answer: '72 km/hr' },
    { q: 'If 20% of a number is 50, what is the number?', options: ['200', '250', '150', '100'], answer: '250' },
    { q: 'A can do a work in 10 days, B in 15 days. Together how many days?', options: ['5 days', '6 days', '8 days', '4 days'], answer: '6 days' },
    { q: 'What is the next number in series: 2, 6, 12, 20, 30, ?', options: ['40', '42', '38', '36'], answer: '42' },
    { q: 'The average of 5 numbers is 20. If one number is excluded, average becomes 15. Find the excluded number.', options: ['30', '35', '40', '45'], answer: '40' },
    { q: 'A sum of money doubles in 8 years at simple interest. In how many years will it triple?', options: ['12 years', '16 years', '20 years', '24 years'], answer: '16 years' },
    { q: 'If the ratio of two numbers is 3:4 and their sum is 63, find the smaller number.', options: ['24', '27', '30', '36'], answer: '27' },
    { q: 'A boat goes 24 km upstream in 6 hours and returns in 4 hours. Find the speed of the boat in still water.', options: ['5 km/hr', '6 km/hr', '4 km/hr', '3 km/hr'], answer: '5 km/hr' },
    { q: 'What comes next: AZ, BY, CX, DW, ?', options: ['EV', 'EU', 'FV', 'FU'], answer: 'EV' },
    { q: 'A shopkeeper marks goods 40% above cost price and gives 25% discount. Find his profit percent.', options: ['5%', '10%', '15%', '8%'], answer: '5%' },
  ],
  technical: [
    { q: 'Which data structure uses LIFO principle?', options: ['Queue', 'Stack', 'Array', 'Linked List'], answer: 'Stack' },
    { q: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], answer: 'O(log n)' },
    { q: 'Which SQL command is used to remove a table completely?', options: ['DELETE', 'DROP', 'TRUNCATE', 'REMOVE'], answer: 'DROP' },
    { q: 'In OOP, which concept allows a child class to have its own implementation of a parent method?', options: ['Encapsulation', 'Abstraction', 'Polymorphism', 'Inheritance'], answer: 'Polymorphism' },
    { q: 'Which layer of OSI model handles routing?', options: ['Data Link', 'Network', 'Transport', 'Session'], answer: 'Network' },
    { q: 'What does DBMS stand for?', options: ['Data Base Management System', 'Data Backup Management Service', 'Digital Base Management System', 'None'], answer: 'Data Base Management System' },
    { q: 'Which of the following is not a valid HTTP method?', options: ['GET', 'POST', 'FETCH', 'DELETE'], answer: 'FETCH' },
    { q: 'What is the default port for HTTPS?', options: ['80', '8080', '443', '21'], answer: '443' },
    { q: 'Which normal form removes transitive dependency?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: '3NF' },
    { q: 'Which of these is a non-primitive data type in Java?', options: ['int', 'char', 'Array', 'boolean'], answer: 'Array' },
  ],
  coding: [
    { q: 'What will this code print?\n\nint x = 5;\nint y = ++x + x++;\nprintf("%d", y);', options: ['10', '11', '12', '13'], answer: '11' },
    { q: 'Which sorting algorithm has the best average time complexity?', options: ['Bubble Sort', 'Merge Sort', 'Selection Sort', 'Insertion Sort'], answer: 'Merge Sort' },
    { q: 'What is the output of: print(2**3**2) in Python?', options: ['64', '512', '256', '81'], answer: '512' },
    { q: 'Which data structure is used for implementing recursion internally?', options: ['Queue', 'Stack', 'Heap', 'Tree'], answer: 'Stack' },
    { q: 'What is the time complexity of accessing an element in an array by index?', options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], answer: 'O(1)' },
  ],
  hr: [
    { q: 'Your manager gives you critical feedback in front of the team. What do you do?', options: ['Argue back immediately', 'Stay calm and discuss privately later', 'Ignore the feedback', 'Complain to HR right away'], answer: 'Stay calm and discuss privately later' },
    { q: 'You disagree with a team decision. What is the best approach?', options: ['Refuse to participate', 'Share your concerns respectfully then support the team decision', 'Complain to others', 'Quit the project'], answer: 'Share your concerns respectfully then support the team decision' },
    { q: 'A teammate is not contributing equally to a group project. What do you do?', options: ['Report them immediately to faculty', 'Talk to them directly and offer help', 'Do their work yourself silently', 'Exclude them from the group'], answer: 'Talk to them directly and offer help' },
    { q: 'You made a mistake at work that affected the team. What is the best action?', options: ['Hide the mistake', 'Blame someone else', 'Own up to it and propose a fix', 'Wait for someone to notice'], answer: 'Own up to it and propose a fix' },
    { q: 'How do you handle working under tight deadlines?', options: ['Panic and skip quality', 'Prioritize tasks and communicate clearly', 'Refuse the deadline', 'Work alone without help'], answer: 'Prioritize tasks and communicate clearly' },
    { q: 'What motivates you most at work?', options: ['Only salary', 'Learning and growth opportunities', 'Avoiding responsibility', 'Working alone always'], answer: 'Learning and growth opportunities' },
  ],
  verbal: [
    { q: "Choose the correct synonym for 'ABUNDANT'", options: ['Scarce', 'Plentiful', 'Empty', 'Rare'], answer: 'Plentiful' },
    { q: "Choose the correct antonym for 'OPTIMISTIC'", options: ['Hopeful', 'Positive', 'Pessimistic', 'Cheerful'], answer: 'Pessimistic' },
    { q: "Fill in the blank: She ___ to the market every day.", options: ['go', 'goes', 'going', 'gone'], answer: 'goes' },
    { q: "Identify the correctly spelled word.", options: ['Recieve', 'Receive', 'Receve', 'Receeve'], answer: 'Receive' },
    { q: "Choose the correct sentence.", options: ["He don't like tea", "He doesn't likes tea", "He doesn't like tea", 'He not like tea'], answer: "He doesn't like tea" },
    { q: "What is the meaning of the idiom 'Break the ice'?", options: ['To start a conversation', 'To end a fight', 'To break something', 'To feel cold'], answer: 'To start a conversation' },
    { q: "Choose the correct passive voice: 'She writes a letter.'", options: ['A letter is written by her', 'A letter was written by her', 'A letter writes by her', 'A letter is writing by her'], answer: 'A letter is written by her' },
    { q: "Choose the word that means the opposite of 'GENEROUS'", options: ['Kind', 'Stingy', 'Giving', 'Helpful'], answer: 'Stingy' },
  ],
}

const testMeta = {
  aptitude:  { title: 'Aptitude Test',       icon: '🧮', time: 25, accent: '#16A34A', bg: '#DCFCE7' },
  technical: { title: 'Technical MCQ Test', icon: '💻', time: 25, accent: '#6366F1', bg: '#EDE9FE' },
  coding:    { title: 'Coding Test',         icon: '⌨️', time: 45, accent: '#F59E0B', bg: '#FEF9C3' },
  hr:        { title: 'HR Test',             icon: '🤝', time: 20, accent: '#10B981', bg: '#D1FAE5' },
  verbal:    { title: 'Verbal English Test', icon: '📖', time: 20, accent: '#EC4899', bg: '#FCE7F3' },
}

export default function ProcturedTest() {
  const { testId } = useParams()
  const navigate = useNavigate()
  const meta = testMeta[testId]
  const questions = testQuestions[testId] || []

  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState({})
  const [flagged, setFlagged] = useState({})
  const [timeLeft, setTimeLeft] = useState(meta ? meta.time * 60 : 1500)
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [tabWarnings, setTabWarnings] = useState(0)
  const [showWarning, setShowWarning] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => { if (!meta) navigate('/tests') }, [meta])

  // Camera setup
  useEffect(() => {
    let localStream = null
    const setupCamera = async () => {
      try {
        if (window._proctorStream && window._proctorStream.active) {
          const tracks = window._proctorStream.getVideoTracks()
          if (tracks.length > 0 && tracks[0].readyState === 'live') {
            if (videoRef.current) { videoRef.current.srcObject = window._proctorStream; await videoRef.current.play().catch(() => {}) }
            return
          }
        }
        localStream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240, facingMode: 'user' }, audio: true })
        window._proctorStream = localStream
        if (videoRef.current) { videoRef.current.srcObject = localStream; await videoRef.current.play().catch(() => {}) }
      } catch (err) { console.error('Camera error:', err.message) }
    }
    setupCamera()
    return () => {
      if (window._proctorStream) { window._proctorStream.getTracks().forEach(t => t.stop()); window._proctorStream = null }
    }
  }, [])

  // Tab switch detection
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !submitted) {
        setTabWarnings(prev => {
          const next = prev + 1
          if (next >= 3) { handleSubmit(); return next }
          setShowWarning(true)
          setTimeout(() => setShowWarning(false), 3000)
          return next
        })
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [submitted])

  // Timer
  useEffect(() => {
    if (submitted || questions.length === 0) return
    if (timeLeft === 0) { handleSubmit(); return }
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000)
    return () => clearInterval(t)
  }, [timeLeft, submitted])

  const formatTime = s => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  const selectAnswer = (option) => setAnswers(prev => ({ ...prev, [current]: option }))
  const toggleFlag = () => setFlagged(prev => ({ ...prev, [current]: !prev[current] }))

  const goNext = () => {
    if (!answers[current]) return
    if (current + 1 < questions.length) setCurrent(current + 1)
    else handleSubmit()
  }

  const handleSubmit = async () => {
    const correctCount = questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0)
    setScore(correctCount)
    setSubmitted(true)

    // Save this round's score into the placement drive tracker (localStorage)
    let allScores = {}
    try {
      const scoresRaw = localStorage.getItem('placementScores')
      allScores = scoresRaw ? JSON.parse(scoresRaw) : {}
      allScores[testId] = { score: correctCount, total: questions.length }
      localStorage.setItem('placementScores', JSON.stringify(allScores))
    } catch (e) { console.error(e) }

    // Check if this is part of a sequential placement drive
    let queue = null, idx = 0, isLast = true
    try {
      const queueRaw = localStorage.getItem('placementQueue')
      if (queueRaw) {
        queue = JSON.parse(queueRaw)
        idx = parseInt(localStorage.getItem('placementIndex') || '0', 10)
        isLast = idx + 1 >= queue.length
      }
    } catch (e) { console.error(e) }

    // Only submit to the Placement leaderboard ONCE — either a standalone
    // round (no queue), or the final round of a complete 5-test drive.
    // Mid-drive rounds are tracked locally but not sent, so partial
    // attempts don't pollute the leaderboard with incomplete totals.
    try {
      const token = localStorage.getItem('token')
      if (!queue) {
        await fetch('http://localhost:5000/api/quiz/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ score: correctCount, totalQuestions: questions.length, timeTaken: (meta.time * 60) - timeLeft, testType: 'placement' })
        })
      } else if (isLast) {
        let totalScore = 0, totalMax = 0
        Object.values(allScores).forEach(s => { totalScore += s.score; totalMax += s.total })
        await fetch('http://localhost:5000/api/quiz/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ score: totalScore, totalQuestions: totalMax, timeTaken: (meta.time * 60) - timeLeft, testType: 'placement' })
        })
      }
    } catch (err) { console.error(err) }

    if (window._proctorStream) { window._proctorStream.getTracks().forEach(t => t.stop()); window._proctorStream = null }
  }

  if (!meta || questions.length === 0) return null

  if (submitted) {
    const pct = Math.round((score / questions.length) * 100)

    // Check if this test is part of a sequential placement drive
    let queue = null, idx = 0, isLastTest = true, nextTestId = null
    try {
      const queueRaw = localStorage.getItem('placementQueue')
      if (queueRaw) {
        queue = JSON.parse(queueRaw)
        idx = parseInt(localStorage.getItem('placementIndex') || '0', 10)
        isLastTest = idx + 1 >= queue.length
        nextTestId = !isLastTest ? queue[idx + 1] : null
      }
    } catch (e) { console.error(e) }

    // Total score summed across the entire drive so far
    let totalScore = score, totalMax = questions.length
    try {
      const scoresRaw = localStorage.getItem('placementScores')
      if (scoresRaw && queue) {
        const scores = JSON.parse(scoresRaw)
        totalScore = 0; totalMax = 0
        Object.values(scores).forEach(s => { totalScore += s.score; totalMax += s.total })
      }
    } catch (e) { console.error(e) }

    const handleContinue = () => {
      if (queue && nextTestId) {
        localStorage.setItem('placementIndex', String(idx + 1))
        navigate(`/guidelines/${nextTestId}`)
      } else if (queue) {
        // Drive fully complete — clear tracking and go to leaderboard
        localStorage.removeItem('placementQueue')
        localStorage.removeItem('placementIndex')
        localStorage.removeItem('placementScores')
        navigate('/leaderboard')
      } else {
        navigate('/dashboard')
      }
    }

    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '24px', padding: '48px', width: '100%', maxWidth: '460px', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>{pct >= 70 ? '🏆' : pct >= 40 ? '🎯' : '📚'}</div>
          <h2 style={{ fontSize: '24px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-0.5px', marginBottom: '8px' }}>{meta.title} Completed!</h2>
          <p style={{ fontSize: '13px', color: '#999', marginBottom: '24px' }}>
            {tabWarnings > 0 ? `⚠️ ${tabWarnings} tab switch warning(s) recorded` : 'No violations recorded'}
          </p>

          <div style={{ background: meta.bg, borderRadius: '16px', padding: '28px', marginBottom: queue ? '16px' : '28px' }}>
            <p style={{ fontSize: '56px', fontWeight: 900, color: meta.accent, letterSpacing: '-2px', lineHeight: 1 }}>{score}/{questions.length}</p>
            <p style={{ color: meta.accent, fontSize: '14px', marginTop: '6px', fontWeight: 600 }}>{pct}% on this round</p>
          </div>

          {queue && (
            <div style={{ background: '#f5f5f0', border: '1px solid #eee', borderRadius: '14px', padding: '16px', marginBottom: '28px' }}>
              <p style={{ fontSize: '11px', color: '#999', fontWeight: 700, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Placement Drive Progress</p>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#0a0a0a' }}>Round {idx + 1} of {queue.length} complete</p>
              <p style={{ fontSize: '12px', color: '#16A34A', fontWeight: 700, marginTop: '4px' }}>Total so far: {totalScore}/{totalMax}</p>
            </div>
          )}

          <button onClick={handleContinue} style={{ width: '100%', background: '#0a0a0a', color: '#fff', border: 'none', padding: '14px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => e.target.style.background = '#16A34A'}
            onMouseLeave={e => e.target.style.background = '#0a0a0a'}
          >
            {queue && nextTestId ? `Continue to ${testMeta[nextTestId].title} →` : queue ? '🏆 View Leaderboard →' : 'Back to Dashboard'}
          </button>
        </div>
      </div>
    )
  }

  const q = questions[current]
  const answeredCount = Object.keys(answers).length
  const selectedOption = answers[current]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>

      <div style={{ background: '#0a0a0a', padding: '0 24px', height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px' }}>{meta.icon}</span>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff' }}>{meta.title}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{ fontSize: '12px', color: '#666' }}>Answered: {answeredCount}/{questions.length}</span>
          <span style={{ fontSize: '14px', fontWeight: 800, color: timeLeft < 60 ? '#FCA5A5' : '#fff', background: timeLeft < 60 ? 'rgba(220,38,38,0.15)' : 'rgba(255,255,255,0.08)', padding: '5px 14px', borderRadius: '100px' }}>
            ⏱ {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {showWarning && (
        <div style={{ position: 'fixed', top: '70px', left: '50%', transform: 'translateX(-50%)', background: '#DC2626', color: '#fff', padding: '12px 24px', borderRadius: '12px', fontSize: '13px', fontWeight: 700, zIndex: 100, boxShadow: '0 8px 24px rgba(220,38,38,0.3)' }}>
          ⚠️ Warning {tabWarnings}/3 — Do not switch tabs! Test will auto-submit at 3 warnings.
        </div>
      )}

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px', display: 'grid', gridTemplateColumns: '1fr 260px', gap: '20px' }}>

        <div>
          <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '20px', padding: '28px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: meta.accent, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Question {current + 1} of {questions.length}</span>
              <button onClick={toggleFlag} style={{ fontSize: '11px', fontWeight: 700, background: flagged[current] ? '#FEF3C7' : '#f5f5f0', color: flagged[current] ? '#92400E' : '#999', border: 'none', padding: '6px 12px', borderRadius: '100px', cursor: 'pointer', fontFamily: 'inherit' }}>
                {flagged[current] ? '🚩 Flagged' : '🏳 Flag for review'}
              </button>
            </div>
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0a0a0a', lineHeight: 1.6, marginBottom: '26px', whiteSpace: 'pre-line' }}>{q.q}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {q.options.map((opt, i) => {
                const isSelected = selectedOption === opt
                return (
                  <button key={i} onClick={() => selectAnswer(opt)}
                    style={{
                      width: '100%', textAlign: 'left', padding: '14px 18px', borderRadius: '14px',
                      border: `1.5px solid ${isSelected ? '#0a0a0a' : '#eee'}`,
                      background: isSelected ? '#0a0a0a' : '#fff',
                      color: isSelected ? '#fff' : '#555',
                      fontSize: '14px', fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                      display: 'flex', alignItems: 'center', gap: '14px'
                    }}
                    onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f5f5f0' }}
                    onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = '#fff' }}
                  >
                    <span style={{ width: '26px', height: '26px', borderRadius: '8px', flexShrink: 0, background: isSelected ? 'rgba(255,255,255,0.15)' : '#f5f5f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 800, color: isSelected ? '#fff' : '#999' }}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: '12px', color: '#bbb', fontWeight: 500 }}>
              {!selectedOption ? '⚠️ Select an answer — you cannot go back once submitted' : '✓ Answer locked in'}
            </p>
            <button onClick={goNext} disabled={!selectedOption}
              style={{ background: selectedOption ? '#0a0a0a' : '#f5f5f0', color: selectedOption ? '#fff' : '#bbb', border: 'none', padding: '13px 28px', borderRadius: '100px', fontSize: '13px', fontWeight: 700, cursor: selectedOption ? 'pointer' : 'not-allowed', fontFamily: 'inherit', transition: 'background 0.15s' }}
              onMouseEnter={e => { if (selectedOption) e.target.style.background = '#16A34A' }}
              onMouseLeave={e => { if (selectedOption) e.target.style.background = '#0a0a0a' }}
            >
              {current + 1 === questions.length ? 'Submit Test ✓' : 'Next Question →'}
            </button>
          </div>
        </div>

        <div>
          <div style={{ background: '#0a0a0a', borderRadius: '16px', overflow: 'hidden', marginBottom: '14px' }}>
            <video ref={videoRef} autoPlay muted playsInline onLoadedMetadata={e => e.target.play()} style={{ width: '100%', height: '110px', objectFit: 'cover', display: 'block' }} />
            <div style={{ padding: '8px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }} />
              <span style={{ fontSize: '10px', color: '#999', fontWeight: 600 }}>Recording</span>
            </div>
          </div>

          <div style={{ background: '#fff', border: '1.5px solid #eee', borderRadius: '16px', padding: '16px' }}>
            <p style={{ fontSize: '11px', fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' }}>Progress</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '6px', marginBottom: '14px' }}>
              {questions.map((_, i) => {
                const isCurrent = i === current
                const isPast = i < current
                const isFlagged = flagged[i]
                return (
                  <div key={i}
                    style={{
                      width: '100%', aspectRatio: 1, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: 700,
                      background: isCurrent ? '#0a0a0a' : isPast ? '#DCFCE7' : '#f5f5f0',
                      color: isCurrent ? '#fff' : isPast ? '#15803D' : '#bbb',
                      border: isFlagged ? '2px solid #F59E0B' : '1px solid transparent'
                    }}
                  >
                    {isPast ? '🔒' : i + 1}
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', color: '#888' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#0a0a0a' }} /> Current</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#DCFCE7' }} /> Locked (submitted)</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '10px', height: '10px', borderRadius: '3px', background: '#f5f5f0' }} /> Upcoming</div>
            </div>
            <p style={{ fontSize: '10px', color: '#ccc', marginTop: '12px', lineHeight: 1.5 }}>
              🔒 Once you move to the next question, previous answers are locked and cannot be changed.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}