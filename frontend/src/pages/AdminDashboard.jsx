import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview')
  const [students, setStudents] = useState([])
  const [questions, setQuestions] = useState([])
  const [stats, setStats] = useState({ totalStudents: 0, totalQuizzes: 0, avgScore: 0, topScore: 0 })
  const [loading, setLoading] = useState(true)
  const [showAddQ, setShowAddQ] = useState(false)
  const [showBulk, setShowBulk] = useState(false)
  const [bulkMethod, setBulkMethod] = useState('form')
  const [csvText, setCsvText] = useState('')
  const [jsonText, setJsonText] = useState('')
  const [bulkMsg, setBulkMsg] = useState('')
  const [qMsg, setQMsg] = useState('')
  const [newQ, setNewQ] = useState({ question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' })
  const [bulkForms, setBulkForms] = useState([
    { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
    { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
    { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
  ])
  const navigate = useNavigate()

  const adminName = localStorage.getItem('adminName') || 'Admin'
  const adminRole = localStorage.getItem('adminRole') || 'faculty'
  const token = localStorage.getItem('adminToken')
  const roleLabel = adminRole === 'tnp' ? 'TnP Coordinator' : adminRole === 'hod' ? 'HOD' : 'Faculty'

  useEffect(() => {
    if (!token) { navigate('/admin/login'); return }
    fetchAll()
  }, [])

  const fetchAll = async () => {
    try {
      const [sRes, qRes, stRes] = await Promise.all([
        fetch('http://localhost:5000/api/admin/students', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/admin/questions', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://localhost:5000/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
      ])
      const [sData, qData, stData] = await Promise.all([sRes.json(), qRes.json(), stRes.json()])
      setStudents(Array.isArray(sData) ? sData : [])
      setQuestions(Array.isArray(qData) ? qData : [])
      setStats(stData)
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const handleAddQuestion = async (e) => {
    e.preventDefault()
    setQMsg('')
    try {
      const res = await fetch('http://localhost:5000/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(newQ)
      })
      const data = await res.json()
      if (res.ok) {
        setQMsg('✅ Question added successfully!')
        setNewQ({ question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' })
        setShowAddQ(false)
        fetchAll()
      } else {
        setQMsg(data.message || 'Failed to add question')
      }
    } catch (err) {
      setQMsg('Server error')
    }
  }

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return
    try {
      await fetch(`http://localhost:5000/api/admin/questions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchAll()
    } catch (err) { console.error(err) }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminRole')
    localStorage.removeItem('adminName')
    navigate('/admin/login')
  }

  const updateBulkForm = (idx, field, value) => {
    const updated = [...bulkForms]
    updated[idx] = { ...updated[idx], [field]: value }
    setBulkForms(updated)
  }

  const handleCsvUpload = async () => {
    setBulkMsg('')
    try {
      const lines = csvText.trim().split('\n')
      const parsed = lines.slice(1).map(line => {
        const vals = line.split(',').map(v => v.trim())
        return {
          question: vals[0],
          options: [vals[1], vals[2], vals[3], vals[4]],
          answer: vals[5],
          category: vals[6] || 'aptitude'
        }
      }).filter(q => q.question && q.answer)

      let success = 0
      for (const q of parsed) {
        const res = await fetch('http://localhost:5000/api/admin/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(q)
        })
        if (res.ok) success++
      }
      setBulkMsg(`✅ Successfully added ${success} of ${parsed.length} questions!`)
      setCsvText('')
      fetchAll()
    } catch (err) {
      setBulkMsg('❌ Error parsing CSV. Please check the format.')
    }
  }

  const handleJsonUpload = async () => {
    setBulkMsg('')
    try {
      const parsed = JSON.parse(jsonText)
      if (!Array.isArray(parsed)) {
        setBulkMsg('❌ JSON must be an array of questions.')
        return
      }
      let success = 0
      for (const q of parsed) {
        const res = await fetch('http://localhost:5000/api/admin/questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(q)
        })
        if (res.ok) success++
      }
      setBulkMsg(`✅ Successfully added ${success} of ${parsed.length} questions!`)
      setJsonText('')
      fetchAll()
    } catch (err) {
      setBulkMsg('❌ Invalid JSON format. Please check your input.')
    }
  }

  const handleBulkFormUpload = async () => {
    setBulkMsg('')
    const valid = bulkForms.filter(f => f.question.trim() && f.answer.trim() && f.options.every(o => o.trim()))
    if (valid.length === 0) {
      setBulkMsg('❌ Please fill in at least one complete question.')
      return
    }
    let success = 0
    for (const q of valid) {
      const res = await fetch('http://localhost:5000/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(q)
      })
      if (res.ok) success++
    }
    setBulkMsg(`✅ Successfully added ${success} of ${valid.length} questions!`)
    setBulkForms([
      { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
      { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
      { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' },
    ])
    fetchAll()
  }

  const tabs = [
    { id: 'overview',    label: '📊 Overview'    },
    { id: 'students',    label: '👥 Students'    },
    { id: 'questions',   label: '📝 Questions'   },
    { id: 'leaderboard', label: '🏆 Leaderboard' },
  ]

  const inp = { width: '100%', border: '1px solid #D1D5DB', borderRadius: '9px', padding: '9px 13px', fontSize: '13px', fontFamily: 'Inter, system-ui, sans-serif', color: '#111827', outline: 'none' }
  const sel = { ...inp, background: '#fff' }
  const btn = (bg, color) => ({ background: bg, color, border: 'none', padding: '10px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter, system-ui, sans-serif' })

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <p style={{ color: '#6B7280' }}>Loading admin dashboard...</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>

      {/* Navbar */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '0 28px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '34px', height: '34px', background: '#16A34A', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>🎓</div>
          <div>
            <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>Admin Panel</p>
            <p style={{ fontSize: '11px', color: '#9CA3AF', lineHeight: 1.2 }}>Campus Readiness Platform</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{adminName}</p>
            <p style={{ fontSize: '11px', color: '#16A34A', fontWeight: 600 }}>{roleLabel}</p>
          </div>
          <button onClick={handleLogout} style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '7px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            Logout
          </button>
        </div>
      </nav>

      {/* Tab bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '0 28px' }}>
        <div style={{ display: 'flex', gap: '2px', maxWidth: '1000px', margin: '0 auto' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{ padding: '14px 16px', fontSize: '13px', fontWeight: 600, background: 'none', border: 'none', borderBottom: `2px solid ${tab === t.id ? '#16A34A' : 'transparent'}`, color: tab === t.id ? '#16A34A' : '#6B7280', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '28px 24px' }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', marginBottom: '20px' }}>Dashboard Overview</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' }}>
              {[
                { label: 'Total Students',    value: stats.totalStudents || students.length, color: '#3B82F6', icon: '👥' },
                { label: 'Total Attempts',    value: stats.totalQuizzes || 0,               color: '#16A34A', icon: '📝' },
                { label: 'Average Score',     value: `${stats.avgScore || 0}%`,             color: '#8B5CF6', icon: '📊' },
                { label: 'Top Score',         value: `${stats.topScore || 0}/10`,           color: '#F59E0B', icon: '🏆' },
              ].map((s, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '20px', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <p style={{ fontSize: '24px', marginBottom: '8px' }}>{s.icon}</p>
                  <p style={{ fontSize: '24px', fontWeight: 800, color: s.color, letterSpacing: '-0.5px' }}>{s.value}</p>
                  <p style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>{s.label}</p>
                </div>
              ))}
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #F3F4F6' }}>
                <p style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>Recent Registrations</p>
              </div>
              {students.slice(0, 5).map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid #F9FAFB' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: '#16A34A' }}>
                      {s.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{s.name}</p>
                      <p style={{ fontSize: '12px', color: '#9CA3AF' }}>{s.email}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', background: '#F0FDF4', color: '#16A34A', fontWeight: 600, padding: '3px 10px', borderRadius: '100px', textTransform: 'capitalize' }}>{s.role}</span>
                </div>
              ))}
              {students.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', fontSize: '14px' }}>No students registered yet</div>
              )}
            </div>
          </div>
        )}

        {/* ── STUDENTS ── */}
        {tab === 'students' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>All Students ({students.length})</h2>
              <input
                type="text"
                placeholder="Search by name or email..."
                onChange={e => {
                  const v = e.target.value.toLowerCase()
                  if (!v) { fetchAll(); return }
                  setStudents(prev => prev.filter(s => s.name?.toLowerCase().includes(v) || s.email?.toLowerCase().includes(v)))
                }}
                style={{ ...inp, width: '260px' }}
              />
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                    {['#', 'Name', 'Email', 'Role', 'Joined'].map((h, i) => (
                      <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#6B7280' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #F9FAFB' }}>
                      <td style={{ padding: '13px 16px', color: '#9CA3AF' }}>{i + 1}</td>
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#16A34A' }}>
                            {s.name?.charAt(0).toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, color: '#111827' }}>{s.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '13px 16px', color: '#6B7280' }}>{s.email}</td>
                      <td style={{ padding: '13px 16px' }}>
                        <span style={{ fontSize: '11px', background: '#F0FDF4', color: '#16A34A', fontWeight: 600, padding: '3px 9px', borderRadius: '100px', textTransform: 'capitalize' }}>{s.role}</span>
                      </td>
                      <td style={{ padding: '13px 16px', color: '#9CA3AF', fontSize: '12px' }}>
                        {s.created_at ? new Date(s.created_at).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF' }}>No students found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── QUESTIONS ── */}
        {tab === 'questions' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827' }}>
                Quiz Questions ({questions.length})
              </h2>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => { setShowBulk(!showBulk); setShowAddQ(false); setBulkMsg('') }}
                  style={{ background: '#EEF2FF', color: '#4338CA', border: '1px solid #C7D2FE', padding: '9px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  📦 Bulk Upload
                </button>
                <button
                  onClick={() => { setShowAddQ(!showAddQ); setShowBulk(false); setQMsg('') }}
                  style={{ background: '#16A34A', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  {showAddQ ? '✕ Cancel' : '+ Add Question'}
                </button>
              </div>
            </div>

            {/* Bulk upload panel */}
            {showBulk && (
              <div style={{ background: '#fff', border: '1.5px solid #C7D2FE', borderRadius: '16px', padding: '24px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '6px' }}>📦 Bulk Question Upload</h3>
                <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '18px' }}>Add multiple questions at once. Choose your method below.</p>

                {/* Method selector */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                  {[
                    { id: 'form', label: '📋 Quick Form' },
                    { id: 'csv',  label: '📄 CSV Upload' },
                    { id: 'json', label: '{ } JSON Paste' },
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => setBulkMethod(m.id)}
                      style={{ padding: '8px 16px', borderRadius: '9px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: '1px solid', background: bulkMethod === m.id ? '#4F46E5' : '#fff', color: bulkMethod === m.id ? '#fff' : '#6B7280', borderColor: bulkMethod === m.id ? '#4F46E5' : '#E5E7EB' }}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Quick Form */}
                {bulkMethod === 'form' && (
                  <div>
                    {bulkForms.map((form, idx) => (
                      <div key={idx} style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '18px', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#6B7280' }}>Question {idx + 1}</span>
                          {bulkForms.length > 1 && (
                            <button onClick={() => setBulkForms(bulkForms.filter((_, i) => i !== idx))}
                              style={{ background: '#FEF2F2', border: 'none', color: '#DC2626', padding: '3px 10px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                              Remove
                            </button>
                          )}
                        </div>
                        <textarea
                          value={form.question}
                          onChange={e => updateBulkForm(idx, 'question', e.target.value)}
                          placeholder="Enter question text..."
                          rows={2}
                          style={{ ...inp, resize: 'none', marginBottom: '10px' }}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                          {form.options.map((opt, oi) => (
                            <input
                              key={oi}
                              value={opt}
                              onChange={e => { const opts = [...form.options]; opts[oi] = e.target.value; updateBulkForm(idx, 'options', opts) }}
                              placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                              style={inp}
                            />
                          ))}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <div>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280', display: 'block', marginBottom: '4px' }}>Correct Answer</label>
                            <select value={form.answer} onChange={e => updateBulkForm(idx, 'answer', e.target.value)} style={sel}>
                              <option value="">Select answer</option>
                              {form.options.map((opt, oi) => opt && <option key={oi} value={opt}>{String.fromCharCode(65 + oi)}. {opt}</option>)}
                            </select>
                          </div>
                          <div>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: '#6B7280', display: 'block', marginBottom: '4px' }}>Category</label>
                            <select value={form.category} onChange={e => updateBulkForm(idx, 'category', e.target.value)} style={sel}>
                              <option value="aptitude">Aptitude</option>
                              <option value="technical">Technical</option>
                              <option value="verbal">Verbal</option>
                              <option value="logical">Logical</option>
                              <option value="coding">Coding</option>
                              <option value="hr">HR</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => setBulkForms([...bulkForms, { question: '', options: ['', '', '', ''], answer: '', category: 'aptitude' }])}
                        style={{ flex: 1, background: '#F9FAFB', border: '1px dashed #D1D5DB', color: '#6B7280', padding: '11px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        + Add Another Question
                      </button>
                      <button
                        onClick={handleBulkFormUpload}
                        style={{ flex: 1, background: '#16A34A', color: '#fff', border: 'none', padding: '11px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Save All Questions ✓
                      </button>
                    </div>
                  </div>
                )}

                {/* CSV Method */}
                {bulkMethod === 'csv' && (
                  <div>
                    <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '16px', marginBottom: '14px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '8px' }}>CSV Format Template:</p>
                      <pre style={{ fontSize: '11px', color: '#6B7280', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '12px', overflow: 'auto', lineHeight: '1.8', fontFamily: 'monospace' }}>
{`question,option1,option2,option3,option4,answer,category
What is 15% of 200?,20,25,30,35,30,aptitude
Which uses LIFO?,Queue,Stack,Array,LinkedList,Stack,technical
Synonym of ABUNDANT?,Scarce,Plentiful,Empty,Rare,Plentiful,verbal`}
                      </pre>
                      <button
                        onClick={() => { navigator.clipboard.writeText(`question,option1,option2,option3,option4,answer,category\nWhat is 15% of 200?,20,25,30,35,30,aptitude`); alert('Template copied!') }}
                        style={{ marginTop: '10px', background: '#F3F4F6', border: '1px solid #E5E7EB', color: '#374151', padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                      >
                        Copy Template
                      </button>
                    </div>
                    <textarea
                      value={csvText}
                      onChange={e => setCsvText(e.target.value)}
                      placeholder="Paste your CSV content here..."
                      rows={8}
                      style={{ ...inp, resize: 'vertical', fontFamily: 'monospace' }}
                    />
                    <button
                      onClick={handleCsvUpload}
                      disabled={!csvText.trim()}
                      style={{ marginTop: '12px', width: '100%', background: csvText.trim() ? '#4F46E5' : '#E5E7EB', color: csvText.trim() ? '#fff' : '#9CA3AF', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: csvText.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}
                    >
                      Upload CSV Questions
                    </button>
                  </div>
                )}

                {/* JSON Method */}
                {bulkMethod === 'json' && (
                  <div>
                    <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '16px', marginBottom: '14px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '8px' }}>JSON Format:</p>
                      <pre style={{ fontSize: '11px', color: '#6B7280', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '12px', overflow: 'auto', lineHeight: '1.8', fontFamily: 'monospace' }}>
{`[
  {
    "question": "What is 2+2?",
    "options": ["1","2","3","4"],
    "answer": "4",
    "category": "aptitude"
  },
  {
    "question": "Which is NOT a language?",
    "options": ["Python","Java","HTML","C++"],
    "answer": "HTML",
    "category": "technical"
  }
]`}
                      </pre>
                    </div>
                    <textarea
                      value={jsonText}
                      onChange={e => setJsonText(e.target.value)}
                      placeholder="Paste your JSON array here..."
                      rows={10}
                      style={{ ...inp, resize: 'vertical', fontFamily: 'monospace' }}
                    />
                    <button
                      onClick={handleJsonUpload}
                      disabled={!jsonText.trim()}
                      style={{ marginTop: '12px', width: '100%', background: jsonText.trim() ? '#4F46E5' : '#E5E7EB', color: jsonText.trim() ? '#fff' : '#9CA3AF', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: jsonText.trim() ? 'pointer' : 'not-allowed', fontFamily: 'inherit' }}
                    >
                      Upload JSON Questions
                    </button>
                  </div>
                )}

                {/* Bulk message */}
                {bulkMsg && (
                  <div style={{ marginTop: '14px', background: bulkMsg.includes('✅') ? '#F0FDF4' : '#FEF2F2', border: `1px solid ${bulkMsg.includes('✅') ? '#DCFCE7' : '#FECACA'}`, borderRadius: '10px', padding: '12px 16px', fontSize: '13px', fontWeight: 600, color: bulkMsg.includes('✅') ? '#16A34A' : '#DC2626' }}>
                    {bulkMsg}
                  </div>
                )}
              </div>
            )}

            {/* Single add question */}
            {showAddQ && (
              <div style={{ background: '#fff', border: '1.5px solid #DCFCE7', borderRadius: '16px', padding: '24px', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '16px' }}>Add Single Question</h3>
                {qMsg && (
                  <div style={{ padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px', fontWeight: 600, background: qMsg.includes('✅') ? '#F0FDF4' : '#FEF2F2', color: qMsg.includes('✅') ? '#16A34A' : '#DC2626' }}>
                    {qMsg}
                  </div>
                )}
                <form onSubmit={handleAddQuestion}>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Question</label>
                    <textarea required value={newQ.question} onChange={e => setNewQ({ ...newQ, question: e.target.value })} placeholder="Enter question..." rows={2}
                      style={{ ...inp, resize: 'none' }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                    {['A', 'B', 'C', 'D'].map((opt, i) => (
                      <div key={i}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#6B7280', marginBottom: '4px' }}>Option {opt}</label>
                        <input required value={newQ.options[i]}
                          onChange={e => { const opts = [...newQ.options]; opts[i] = e.target.value; setNewQ({ ...newQ, options: opts }) }}
                          placeholder={`Option ${opt}`} style={inp} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Correct Answer</label>
                      <select required value={newQ.answer} onChange={e => setNewQ({ ...newQ, answer: e.target.value })} style={sel}>
                        <option value="">Select answer</option>
                        {newQ.options.map((opt, i) => opt && <option key={i} value={opt}>{String.fromCharCode(65 + i)}. {opt}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Category</label>
                      <select value={newQ.category} onChange={e => setNewQ({ ...newQ, category: e.target.value })} style={sel}>
                        <option value="aptitude">Aptitude</option>
                        <option value="technical">Technical</option>
                        <option value="verbal">Verbal</option>
                        <option value="logical">Logical</option>
                        <option value="coding">Coding</option>
                        <option value="hr">HR</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" style={{ width: '100%', background: '#16A34A', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                    Save Question
                  </button>
                </form>
              </div>
            )}

            {/* Questions list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {questions.map((q, i) => (
                <div key={i} style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, background: '#F3F4F6', color: '#6B7280', padding: '3px 9px', borderRadius: '100px', textTransform: 'capitalize' }}>{q.category}</span>
                        <span style={{ fontSize: '11px', color: '#9CA3AF' }}>Q{i + 1}</span>
                      </div>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', lineHeight: '1.5' }}>{q.question}</p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {q.options?.map((opt, j) => (
                          <span key={j} style={{ fontSize: '12px', padding: '6px 12px', borderRadius: '8px', fontWeight: 500, background: opt === q.answer ? '#F0FDF4' : '#F9FAFB', color: opt === q.answer ? '#16A34A' : '#6B7280', border: `1px solid ${opt === q.answer ? '#DCFCE7' : '#E5E7EB'}` }}>
                            {String.fromCharCode(65 + j)}. {opt} {opt === q.answer ? '✓' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button onClick={() => handleDeleteQuestion(q.id)}
                      style={{ background: '#FEF2F2', border: 'none', color: '#DC2626', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {questions.length === 0 && (
                <div style={{ textAlign: 'center', padding: '48px', color: '#9CA3AF', background: '#fff', borderRadius: '14px', border: '1px solid #E5E7EB' }}>
                  <p style={{ fontSize: '36px', marginBottom: '12px' }}>📝</p>
                  <p style={{ fontSize: '14px' }}>No questions yet. Use Bulk Upload or Add Question above!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── LEADERBOARD ── */}
        {tab === 'leaderboard' && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#111827', marginBottom: '20px' }}>Student Leaderboard</h2>
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 120px 100px', background: '#16A34A', padding: '13px 20px' }}>
                {['Rank', 'Student', 'Best Score', 'Attempts'].map((h, i) => (
                  <div key={i} style={{ fontSize: '12px', fontWeight: 700, color: '#fff', textAlign: i > 1 ? 'center' : 'left' }}>{h}</div>
                ))}
              </div>
              {students.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', color: '#9CA3AF' }}>
                  <p style={{ fontSize: '36px', marginBottom: '12px' }}>🏆</p>
                  <p style={{ fontSize: '14px' }}>No scores yet. Students need to take quizzes first.</p>
                </div>
              ) : students.slice(0, 10).map((s, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 120px 100px', padding: '14px 20px', borderBottom: '1px solid #F3F4F6', alignItems: 'center', background: i === 0 ? '#FFFBEB' : '#fff' }}>
                  <div style={{ fontSize: '18px' }}>{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700, color: '#16A34A' }}>
                      {s.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{s.name}</p>
                      <p style={{ fontSize: '11px', color: '#9CA3AF' }}>{s.email}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: '16px', fontWeight: 800, color: '#16A34A' }}>—</div>
                  <div style={{ textAlign: 'center', fontSize: '13px', color: '#6B7280' }}>—</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}