import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const domains = [
  {
    id: 'iot',
    title: 'Internet of Things',
    short: 'IoT',
    icon: '🌐',
    tag: 'Core Branch Domain',
    tagBg: '#DBEAFE', tagColor: '#1D4ED8',
    accent: '#3B82F6',
    bg: '#DBEAFE',
    desc: 'Design and develop smart connected devices, sensors and embedded systems for real-world automation and smart environments.',
    careers: [
      { role: 'IoT Engineer', salary: '₹4–18 LPA', demand: 'High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Embedded Developer', salary: '₹4–16 LPA', demand: 'High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Firmware Engineer', salary: '₹5–20 LPA', demand: 'Medium', demandBg: '#FEF9C3', demandColor: '#92400E' },
      { role: 'Smart Systems Architect', salary: '₹8–25 LPA', demand: 'High', demandBg: '#DCFCE7', demandColor: '#15803D' },
    ],
    skills: ['C/C++', 'Arduino', 'Raspberry Pi', 'MQTT', 'Python', 'AWS IoT', 'Embedded Linux', 'REST APIs'],
    companies: ['Siemens', 'Bosch', 'Honeywell', 'L&T', 'Tata Elxsi', 'Wipro', 'Infosys'],
    certs: ['AWS IoT Core', 'Cisco IoT', 'Google Cloud IoT', 'ARM Cortex'],
    roadmap: ['Learn C/C++ basics', 'Arduino and Raspberry Pi hands-on', 'Study MQTT and IoT protocols', 'Work with cloud IoT platforms', 'Build a smart home project', 'Get AWS IoT certification'],
  },
  {
    id: 'cybersecurity',
    title: 'Cyber Security',
    short: 'Cyber Security',
    icon: '🔐',
    tag: 'Core Branch Domain',
    tagBg: '#FEE2E2', tagColor: '#DC2626',
    accent: '#EF4444',
    bg: '#FEE2E2',
    desc: 'Protect digital systems, networks and data from cyber attacks using ethical hacking, penetration testing and security tools.',
    careers: [
      { role: 'SOC Analyst', salary: '₹4–15 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Penetration Tester', salary: '₹6–25 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Security Engineer', salary: '₹8–30 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
      { role: 'Ethical Hacker', salary: '₹5–20 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
    ],
    skills: ['Kali Linux', 'Wireshark', 'Metasploit', 'SIEM/Splunk', 'Python', 'Network Protocols', 'OWASP', 'Forensics'],
    companies: ['Infosys', 'TCS', 'Palo Alto', 'Check Point', 'Deloitte', 'IBM Security', 'Wipro'],
    certs: ['CEH (EC-Council)', 'CompTIA Security+', 'OSCP', 'CISSP', 'Certified SOC Analyst'],
    roadmap: ['Learn networking basics', 'Master Linux command line', 'Study ethical hacking fundamentals', 'Use tools like Nmap and Burp Suite', 'Participate in CTF competitions', 'Get CEH or CompTIA Security+'],
  },
  {
    id: 'blockchain',
    title: 'Blockchain Technology',
    short: 'Blockchain',
    icon: '⛓',
    tag: 'Core Branch Domain',
    tagBg: '#EDE9FE', tagColor: '#5B21B6',
    accent: '#8B5CF6',
    bg: '#EDE9FE',
    desc: 'Build decentralized applications, smart contracts and Web3 solutions on blockchain platforms like Ethereum and Hyperledger.',
    careers: [
      { role: 'Blockchain Developer', salary: '₹6–30 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
      { role: 'Smart Contract Developer', salary: '₹8–35 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
      { role: 'Web3 Engineer', salary: '₹10–40 LPA', demand: 'Growing', demandBg: '#EDE9FE', demandColor: '#5B21B6' },
      { role: 'DeFi Analyst', salary: '₹6–25 LPA', demand: 'Growing', demandBg: '#EDE9FE', demandColor: '#5B21B6' },
    ],
    skills: ['Solidity', 'Ethereum', 'Web3.js', 'Hardhat', 'React', 'Node.js', 'IPFS', 'Truffle'],
    companies: ['Infosys Blockchain', 'TCS', 'IBM Blockchain', 'Polygon', 'Chainlink', 'WazirX', 'Wipro'],
    certs: ['Certified Blockchain Developer', 'Ethereum Developer', 'Hyperledger Fabric', 'Web3 Foundation'],
    roadmap: ['Learn JavaScript basics', 'Understand blockchain concepts', 'Write Solidity smart contracts', 'Build a dApp project', 'Deploy on Ethereum testnet', 'Get Blockchain Developer certification'],
  },
  {
    id: 'software',
    title: 'Software Development',
    short: 'Software Dev',
    icon: '💻',
    tag: 'CSE Core Domain',
    tagBg: '#DCFCE7', tagColor: '#15803D',
    accent: '#16A34A',
    bg: '#DCFCE7',
    desc: 'Build web and mobile applications using modern frameworks. The most in-demand domain in campus placements across all MNCs.',
    careers: [
      { role: 'Full Stack Developer', salary: '₹5–25 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Frontend Developer', salary: '₹4–18 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Backend Developer', salary: '₹5–22 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Mobile App Developer', salary: '₹5–20 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
    ],
    skills: ['HTML/CSS/JS', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'Git', 'REST APIs'],
    companies: ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'HCL', 'Capgemini'],
    certs: ['Meta Frontend Developer', 'AWS Developer', 'Google Android Dev', 'Oracle Java'],
    roadmap: ['Learn HTML CSS JavaScript', 'Master React or Angular', 'Build Node.js backend', 'Learn SQL and MongoDB', 'Build 3 portfolio projects', 'Apply for internships'],
  },
  {
    id: 'cloud',
    title: 'Cloud Computing',
    short: 'Cloud',
    icon: '☁️',
    tag: 'Emerging Domain',
    tagBg: '#CFFAFE', tagColor: '#0E7490',
    accent: '#06B6D4',
    bg: '#CFFAFE',
    desc: 'Manage cloud infrastructure and deploy scalable applications on AWS, Azure and Google Cloud for enterprise clients.',
    careers: [
      { role: 'Cloud Engineer', salary: '₹6–28 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'DevOps Engineer', salary: '₹7–30 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Cloud Architect', salary: '₹15–50 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
      { role: 'Site Reliability Engineer', salary: '₹10–40 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
    ],
    skills: ['AWS/Azure/GCP', 'Docker', 'Kubernetes', 'Terraform', 'Linux', 'CI/CD', 'Python', 'Bash'],
    companies: ['AWS', 'Microsoft', 'Google', 'Infosys', 'TCS', 'Wipro Cloud', 'Capgemini'],
    certs: ['AWS Solutions Architect', 'Azure Administrator', 'GCP Associate', 'Docker Certified'],
    roadmap: ['Learn Linux basics', 'AWS free tier hands-on practice', 'Study Docker containers', 'Learn Kubernetes basics', 'Build CI/CD pipelines', 'Get AWS Solutions Architect cert'],
  },
  {
    id: 'aiml',
    title: 'AI & Machine Learning',
    short: 'AI / ML',
    icon: '🤖',
    tag: 'Emerging Domain',
    tagBg: '#FEF9C3', tagColor: '#92400E',
    accent: '#F59E0B',
    bg: '#FEF9C3',
    desc: 'Build intelligent systems using machine learning, deep learning and data science to solve real-world business problems.',
    careers: [
      { role: 'ML Engineer', salary: '₹8–40 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'Data Scientist', salary: '₹8–35 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
      { role: 'AI Research Engineer', salary: '₹12–60 LPA', demand: 'High', demandBg: '#DBEAFE', demandColor: '#1D4ED8' },
      { role: 'Data Analyst', salary: '₹4–18 LPA', demand: 'Very High', demandBg: '#DCFCE7', demandColor: '#15803D' },
    ],
    skills: ['Python', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'SQL', 'Statistics', 'NLP'],
    companies: ['Google AI', 'Microsoft AI', 'TCS', 'Infosys AI', 'IBM Watson', 'Amazon AI', 'Wipro AI'],
    certs: ['Google ML Certificate', 'IBM Data Science', 'DeepLearning.AI', 'Coursera ML Specialization'],
    roadmap: ['Learn Python and math basics', 'Study Pandas and NumPy', 'Implement ML algorithms', 'Practice deep learning', 'Build 2 ML projects', 'Compete on Kaggle'],
  },
]

const detailTabs = ['careers', 'skills', 'companies', 'roadmap']

export default function DomainDashboard() {
  const [selected, setSelected] = useState(null)
  const [activeTab, setActiveTab] = useState('careers')
  const [hovered, setHovered] = useState(null)
  const navigate = useNavigate()

  const open = (domain) => { setSelected(domain); setActiveTab('careers'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const close = () => setSelected(null)

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Career exploration</p>
          <h1 style={{ fontSize: '36px', fontWeight: 900, color: '#0a0a0a', letterSpacing: '-1px', lineHeight: 1.1, marginBottom: '10px' }}>
            🌐 Domain Explorer
          </h1>
          <p style={{ fontSize: '14px', color: '#888' }}>
            Explore career paths, skills, companies and roadmaps for your branch
          </p>
        </div>

        {/* Domain grid — no domain selected */}
        {!selected && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '16px' }}>
            {domains.map(d => (
              <div
                key={d.id}
                onClick={() => open(d)}
                onMouseEnter={() => setHovered(d.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  background: '#fff',
                  border: '1px solid #eee',
                  borderRadius: '20px', padding: '28px 24px',
                  cursor: 'pointer', transition: 'all 0.2s',
                  transform: hovered === d.id ? 'translateY(-5px)' : 'translateY(0)',
                  boxShadow: hovered === d.id ? '0 20px 40px rgba(0,0,0,0.1)' : 'none',
                  position: 'relative', overflow: 'hidden'
                }}
              >
                {/* Top accent bar — always visible like test-card */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: d.accent, borderRadius: '3px 3px 0 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
                  <div style={{ width: '52px', height: '52px', background: d.bg, borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', transition: 'transform 0.2s', transform: hovered === d.id ? 'scale(1.1)' : 'scale(1)' }}>
                    {d.icon}
                  </div>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '4px 10px', borderRadius: '100px', background: d.tagBg, color: d.tagColor }}>
                    {d.tag}
                  </span>
                </div>

                <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#0a0a0a', marginBottom: '8px', letterSpacing: '-0.3px' }}>{d.title}</h3>
                <p style={{ fontSize: '13px', color: '#888', lineHeight: 1.65, marginBottom: '18px' }}>{d.desc}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '14px' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#555' }}>💼 {d.careers.length} careers</span>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: '#555' }}>🏢 {d.companies.length} companies</span>
                  </div>
                  <span style={{ fontSize: '13px', color: d.accent, fontWeight: 700, transition: 'transform 0.2s', display: 'inline-block', transform: hovered === d.id ? 'translateX(4px)' : 'translateX(0)' }}>→</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Domain detail view */}
        {selected && (
          <div>

            {/* Back button */}
            <button
              onClick={close}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', border: '1.5px solid #eee', color: '#0a0a0a', padding: '9px 18px', borderRadius: '100px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', marginBottom: '24px', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#0a0a0a' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#eee' }}
            >
              ← All domains
            </button>

            {/* Domain header card */}
            <div style={{ background: '#0a0a0a', borderRadius: '22px', padding: '32px', marginBottom: '20px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', width: '250px', height: '250px', background: `${selected.accent}15`, borderRadius: '50%', top: '-80px', right: '-60px' }} />
              <div style={{ position: 'absolute', width: '150px', height: '150px', background: `${selected.accent}08`, borderRadius: '50%', bottom: '-40px', left: '30%' }} />
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <div style={{ width: '64px', height: '64px', background: selected.bg, borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', flexShrink: 0 }}>
                    {selected.icon}
                  </div>
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: 700, background: selected.bg, color: selected.accent, padding: '4px 12px', borderRadius: '100px', display: 'inline-block', marginBottom: '8px' }}>
                      {selected.tag}
                    </span>
                    <h2 style={{ fontSize: '26px', fontWeight: 900, color: '#fff', letterSpacing: '-0.8px', marginBottom: '6px' }}>{selected.title}</h2>
                    <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.65, maxWidth: '520px' }}>{selected.desc}</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/chat')}
                  style={{ background: '#fff', color: '#0a0a0a', border: 'none', padding: '11px 22px', borderRadius: '100px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', transition: 'all 0.15s', flexShrink: 0 }}
                  onMouseEnter={e => { e.target.style.background = selected.bg; e.target.style.color = selected.accent }}
                  onMouseLeave={e => { e.target.style.background = '#fff'; e.target.style.color = '#0a0a0a' }}
                >
                  🤖 Ask AI about this domain
                </button>
              </div>
            </div>

            {/* Detail tabs */}
            <div style={{ display: 'flex', gap: '4px', background: '#fff', border: '1px solid #eee', borderRadius: '14px', padding: '5px', marginBottom: '20px', width: 'fit-content' }}>
              {detailTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '9px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'inherit', border: 'none', transition: 'all 0.15s',
                    background: activeTab === tab ? '#0a0a0a' : 'none',
                    color: activeTab === tab ? '#fff' : '#888',
                    textTransform: 'capitalize'
                  }}
                >
                  {tab === 'careers' ? '💼 Careers' : tab === 'skills' ? '🛠 Skills' : tab === 'companies' ? '🏢 Companies' : '🗺 Roadmap'}
                </button>
              ))}
            </div>

            {/* CAREERS TAB */}
            {activeTab === 'careers' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '14px' }}>
                {selected.careers.map((career, i) => (
                  <div key={i} style={{ background: '#fff', border: '1px solid #eee', borderRadius: '18px', padding: '24px', transition: 'transform 0.2s', cursor: 'default' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0a0a0a', letterSpacing: '-0.3px' }}>{career.role}</h3>
                      <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '100px', background: career.demandBg, color: career.demandColor, whiteSpace: 'nowrap', marginLeft: '12px' }}>
                        {career.demand}
                      </span>
                    </div>
                    <p style={{ fontSize: '26px', fontWeight: 900, color: selected.accent, letterSpacing: '-0.5px', marginBottom: '4px' }}>{career.salary}</p>
                    <p style={{ fontSize: '12px', color: '#bbb', fontWeight: 500 }}>Expected salary range in India</p>
                  </div>
                ))}
              </div>
            )}

            {/* SKILLS TAB */}
            {activeTab === 'skills' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '18px', padding: '28px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0a0a0a', marginBottom: '18px', letterSpacing: '-0.2px' }}>🛠 Key Skills Required</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {selected.skills.map((skill, i) => (
                      <span key={i} style={{ fontSize: '13px', fontWeight: 600, padding: '7px 14px', borderRadius: '100px', background: '#f5f5f0', border: '1.5px solid #eee', color: '#0a0a0a', transition: 'all 0.15s', cursor: 'default' }}
                        onMouseEnter={e => { e.target.style.background = selected.bg; e.target.style.borderColor = selected.accent; e.target.style.color = selected.accent }}
                        onMouseLeave={e => { e.target.style.background = '#f5f5f0'; e.target.style.borderColor = '#eee'; e.target.style.color = '#0a0a0a' }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '18px', padding: '28px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0a0a0a', marginBottom: '18px', letterSpacing: '-0.2px' }}>🎖 Top Certifications</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {selected.certs.map((cert, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#f5f5f0', border: '1px solid #eee', borderRadius: '12px', padding: '12px 16px' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: selected.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>🏅</div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#0a0a0a' }}>{cert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* COMPANIES TAB */}
            {activeTab === 'companies' && (
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '18px', padding: '28px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0a0a0a', marginBottom: '22px', letterSpacing: '-0.2px' }}>🏢 Top Hiring Companies</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px' }}>
                  {selected.companies.map((co, i) => (
                    <div key={i} style={{ background: '#f5f5f0', border: '1px solid #eee', borderRadius: '14px', padding: '20px', textAlign: 'center', transition: 'all 0.2s', cursor: 'default' }}
                      onMouseEnter={e => { e.currentTarget.style.background = selected.bg; e.currentTarget.style.borderColor = selected.accent; e.currentTarget.style.transform = 'translateY(-3px)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#f5f5f0'; e.currentTarget.style.borderColor = '#eee'; e.currentTarget.style.transform = 'translateY(0)' }}
                    >
                      <div style={{ fontSize: '26px', marginBottom: '8px' }}>🏢</div>
                      <p style={{ fontSize: '13px', fontWeight: 800, color: '#0a0a0a', letterSpacing: '-0.2px' }}>{co}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ROADMAP TAB */}
            {activeTab === 'roadmap' && (
              <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: '18px', padding: '28px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#0a0a0a', marginBottom: '24px', letterSpacing: '-0.2px' }}>🗺 Learning Roadmap</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '28px' }}>
                  {selected.roadmap.map((step, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '11px', background: i === 0 ? '#0a0a0a' : '#f5f5f0', border: `1.5px solid ${i === 0 ? '#0a0a0a' : '#eee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, color: i === 0 ? '#fff' : '#999', flexShrink: 0 }}>
                        {i + 1}
                      </div>
                      <div style={{ flex: 1, background: '#f5f5f0', border: '1.5px solid #eee', borderRadius: '12px', padding: '13px 18px', fontSize: '14px', fontWeight: 600, color: '#0a0a0a' }}>
                        {step}
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI tip card */}
                <div style={{ background: '#0a0a0a', borderRadius: '14px', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <div>
                    <p style={{ fontWeight: 800, color: '#fff', fontSize: '14px', marginBottom: '4px' }}>💡 Get a personalized roadmap</p>
                    <p style={{ color: '#555', fontSize: '12px' }}>Ask Claude AI to create a custom learning plan based on your current skills and goals.</p>
                  </div>
                  <button
                    onClick={() => navigate('/chat')}
                    style={{ background: '#fff', color: '#0a0a0a', border: 'none', padding: '10px 20px', borderRadius: '100px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.target.style.background = selected.bg; e.target.style.color = selected.accent }}
                    onMouseLeave={e => { e.target.style.background = '#fff'; e.target.style.color = '#0a0a0a' }}
                  >
                    Open AI Chat →
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  )
}