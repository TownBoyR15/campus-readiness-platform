import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const tips = [
  { cat: '📋 Basic Structure', items: ['Keep resume to 1 page for freshers', 'Use standard fonts like Arial or Calibri size 10-12', 'Save and send as PDF always', 'Use clear section headings', 'Keep margins between 0.5 to 1 inch'] },
  { cat: '👤 Personal Details', items: ['Include name, phone, email and LinkedIn', 'Add GitHub profile if you have projects', 'Do not add photo, religion or marital status', 'Use professional email like firstname.lastname@gmail.com'] },
  { cat: '🎓 Education', items: ['List most recent degree first', 'Include college name, degree, branch and year', 'Add CGPA only if above 7.0', 'Include 12th and 10th percentage'] },
  { cat: '💻 Skills', items: ['List technical skills relevant to the job', 'Group skills by category — Languages, Tools, Frameworks', 'Only list skills you can answer questions about', 'Include certifications with platform name and year'] },
  { cat: '🚀 Projects', items: ['Include 2 to 3 best projects', 'Add project title, tech stack used and GitHub link', 'Write 2 to 3 lines describing what the project does', 'Include live demo link if available'] },
  { cat: '💼 Experience', items: ['List internships in reverse chronological order', 'Use action verbs — Built, Developed, Designed, Implemented', 'Quantify achievements where possible', 'Include company name, role, duration and location'] },
  { cat: '🏆 Achievements', items: ['Add hackathon wins or participation', 'Include competitive coding rankings', 'Mention positions of responsibility in college', 'Include any open source contributions'] },
  { cat: '❌ Common Mistakes', items: ['Do not use tables or columns — ATS cannot read them', 'Avoid spelling and grammar mistakes', 'Do not use fancy templates with colors and graphics', 'Never lie or exaggerate on your resume'] },
]

const checklist = ['Spell checked entire resume', 'Saved as PDF', 'One page only', 'No photo included', 'GitHub links working', 'Phone number correct', 'Email is professional', 'No tables or columns', 'Action verbs used', 'CGPA above 7.0 noted']

export default function ResumeTips() {
  const [open, setOpen] = useState(null)
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />
      <div style={{ maxWidth: '740px', margin: '0 auto', padding: '40px 24px' }}>

        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Career tools</p>
          <h1 style={{ fontSize: '36px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', marginBottom: '10px' }}>📄 Resume Tips</h1>
          <p style={{ fontSize: '14px', color: '#999' }}>Everything you need to build a strong placement resume</p>
        </div>

        {/* AI banner */}
        <div style={{ background: '#0a0a0a', borderRadius: '16px', padding: '20px 24px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>🤖</div>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 800, color: '#fff', fontSize: '14px', marginBottom: '3px' }}>Get AI-powered resume advice</p>
            <p style={{ color: '#555', fontSize: '12px' }}>Ask Claude AI to review your resume and give personalized tips</p>
          </div>
          <button onClick={() => navigate('/chat')} style={{ background: '#fff', color: '#0a0a0a', border: 'none', padding: '9px 18px', borderRadius: '100px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
            Open AI Chat →
          </button>
        </div>

        {/* Accordion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '28px' }}>
          {tips.map((tip, i) => (
            <div key={i} style={{ background: '#fff', border: `1.5px solid ${open === i ? '#0a0a0a' : '#ebebeb'}`, borderRadius: '14px', overflow: 'hidden', transition: 'border-color 0.15s' }}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', gap: '16px' }}
              >
                <span style={{ fontSize: '14px', fontWeight: 700, color: '#0a0a0a' }}>{tip.cat}</span>
                <span style={{ fontSize: '11px', color: '#999', transition: 'transform 0.2s', display: 'block', transform: open === i ? 'rotate(180deg)' : 'rotate(0)' }}>▼</span>
              </button>
              {open === i && (
                <div style={{ padding: '0 20px 18px' }}>
                  {tip.items.map((item, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0a0a0a', flexShrink: 0, marginTop: '7px' }} />
                      <p style={{ fontSize: '13px', color: '#555', lineHeight: 1.65 }}>{item}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Checklist */}
        <div style={{ background: '#fff', border: '1.5px solid #ebebeb', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0a0a0a', marginBottom: '18px', letterSpacing: '-0.2px' }}>✅ Pre-submission Checklist</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {checklist.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '18px', height: '18px', borderRadius: '5px', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#fff', fontWeight: 700, flexShrink: 0 }}>✓</div>
                <span style={{ fontSize: '12px', color: '#555', fontWeight: 500 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <button onClick={() => navigate('/tests')} style={{ background: '#0a0a0a', color: '#fff', border: 'none', padding: '13px 28px', borderRadius: '100px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => e.target.style.background = '#16A34A'}
            onMouseLeave={e => e.target.style.background = '#0a0a0a'}
          >
            🎯 Take a Placement Test
          </button>
        </div>
      </div>
    </div>
  )
}