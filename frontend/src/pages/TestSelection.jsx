import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const ORDER = ['aptitude', 'technical', 'coding', 'hr', 'verbal']

const tests = [
  { id: 'aptitude', title: 'Aptitude Test', icon: '🧮', desc: 'Quantitative, logical reasoning and verbal ability — the backbone of every MNC screening round.', questions: 20, time: 25, difficulty: 'Medium', accent: '#16A34A', bg: '#DCFCE7', diffBg: '#DCFCE7', diffColor: '#15803D', topics: ['Quantitative', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'] },
  { id: 'technical', title: 'Technical MCQ', icon: '💻', desc: 'Core CS concepts across DBMS, OS, Computer Networks, OOP and Data Structures.', questions: 20, time: 25, difficulty: 'Medium', accent: '#6366F1', bg: '#EDE9FE', diffBg: '#EDE9FE', diffColor: '#5B21B6', topics: ['DSA', 'DBMS', 'OS', 'Computer Networks', 'OOP'] },
  { id: 'coding', title: 'Coding Test', icon: '⌨️', desc: 'Write and run real code in Python, Java or C++. Timed problems across arrays and strings.', questions: 5, time: 45, difficulty: 'Hard', accent: '#F59E0B', bg: '#FEF9C3', diffBg: '#FEF9C3', diffColor: '#92400E', topics: ['Arrays', 'Strings', 'Loops', 'Functions', 'Problem Solving'] },
  { id: 'hr', title: 'HR Test', icon: '🤝', desc: 'Personality, situational judgement and behavioral questions assessing workplace readiness.', questions: 15, time: 20, difficulty: 'Easy', accent: '#10B981', bg: '#D1FAE5', diffBg: '#D1FAE5', diffColor: '#065F46', topics: ['Teamwork', 'Leadership', 'Communication', 'Work Ethics'] },
  { id: 'verbal', title: 'Verbal English', icon: '📖', desc: 'Grammar, vocabulary, reading comprehension and sentence correction for English rounds.', questions: 20, time: 20, difficulty: 'Medium', accent: '#EC4899', bg: '#FCE7F3', diffBg: '#FCE7F3', diffColor: '#831843', topics: ['Grammar', 'Vocabulary', 'Comprehension', 'Sentence Correction'] },
]

export default function TestSelection() {
  const [selected, setSelected] = useState(null)
  const [hovered, setHovered] = useState(null)
  const navigate = useNavigate()

  // Starts the full sequential placement drive from the selected test onward
  const startPlacementDrive = (testId) => {
    const startIdx = ORDER.indexOf(testId)
    const queue = ORDER.slice(startIdx)
    localStorage.setItem('placementQueue', JSON.stringify(queue))
    localStorage.setItem('placementIndex', '0')
    localStorage.setItem('placementScores', JSON.stringify({}))
    navigate(`/guidelines/${queue[0]}`)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>

        <div style={{ marginBottom: '36px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Test catalogue</p>
          <h1 style={{ fontSize: '36px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', lineHeight: 1.1, marginBottom: '10px' }}>
            5 tests. Every round covered.
          </h1>
          <p style={{ fontSize: '14px', color: '#999' }}>
            Select a starting round — the drive continues automatically through the remaining rounds
          </p>
        </div>

        {selected && (
          <div style={{ background: '#0a0a0a', borderRadius: '18px', padding: '20px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '50px', height: '50px', background: selected.bg, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                {selected.icon}
              </div>
              <div>
                <p style={{ fontSize: '16px', fontWeight: 800, color: '#fff', letterSpacing: '-0.3px' }}>{selected.title}</p>
                <p style={{ fontSize: '13px', color: '#555', marginTop: '2px' }}>
                  Round {ORDER.indexOf(selected.id) + 1} of {ORDER.length} · then continues automatically
                </p>
              </div>
            </div>
            <button
              onClick={() => startPlacementDrive(selected.id)}
              style={{ background: '#fff', color: '#0a0a0a', border: 'none', padding: '12px 28px', borderRadius: '100px', fontSize: '14px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { e.target.style.background = selected.accent; e.target.style.color = '#fff' }}
              onMouseLeave={e => { e.target.style.background = '#fff'; e.target.style.color = '#0a0a0a' }}
            >
              Start Placement Drive →
            </button>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
          {tests.map(test => {
            const isSelected = selected?.id === test.id
            const isHov = hovered === test.id
            return (
              <div
                key={test.id}
                onClick={() => setSelected(test)}
                onMouseEnter={() => setHovered(test.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  background: '#fff',
                  border: `1.5px solid ${isSelected ? test.accent : '#ebebeb'}`,
                  borderRadius: '20px', padding: '24px', cursor: 'pointer',
                  transition: 'all 0.2s',
                  transform: isHov ? 'translateY(-5px)' : 'translateY(0)',
                  boxShadow: isHov ? `0 16px 40px ${test.accent}18` : isSelected ? `0 8px 24px ${test.accent}20` : 'none',
                  position: 'relative', overflow: 'hidden'
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: isSelected || isHov ? test.accent : 'transparent', borderRadius: '3px 3px 0 0', transition: 'background 0.2s' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ width: '48px', height: '48px', background: test.bg, borderRadius: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', transition: 'transform 0.2s', transform: isHov ? 'scale(1.1)' : 'scale(1)' }}>
                    {test.icon}
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '5px 12px', borderRadius: '100px', background: test.diffBg, color: test.diffColor }}>
                    {test.difficulty}
                  </span>
                </div>

                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0a0a0a', marginBottom: '8px', letterSpacing: '-0.3px' }}>{test.title}</h3>
                <p style={{ fontSize: '13px', color: '#999', lineHeight: 1.6, marginBottom: '16px' }}>{test.desc}</p>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#555' }}>📝 {test.questions} Qs</span>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#555' }}>⏱ {test.time} min</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {test.topics.slice(0, 3).map((t, i) => (
                    <span key={i} style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '100px', background: test.bg, color: test.diffColor }}>{t}</span>
                  ))}
                  {test.topics.length > 3 && (
                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '100px', background: '#f5f5f0', color: '#999' }}>+{test.topics.length - 3}</span>
                  )}
                </div>

                {isSelected && (
                  <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: test.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#fff', fontWeight: 700 }}>✓</div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: test.accent }}>Selected — click Start Placement Drive above</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {!selected && (
          <p style={{ textAlign: 'center', color: '#bbb', fontSize: '13px', marginTop: '24px' }}>
            👆 Click a test card to select your starting round
          </p>
        )}
      </div>
    </div>
  )
}