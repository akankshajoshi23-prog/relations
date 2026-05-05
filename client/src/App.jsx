import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import Departments from './pages/Departments'
import Employees from './pages/Employees'
import Projects from './pages/Projects'

const TABS = [
  { id: 'departments', label: '🏢 Departments', desc: 'One-to-Many' },
  { id: 'employees',   label: '👤 Employees',   desc: 'Both relationships' },
  { id: 'projects',    label: '📁 Projects',    desc: 'Many-to-Many' },
]

export default function App() {
  const [tab, setTab] = useState('departments')

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Toaster position="top-right" />

      {/* Header */}
      <div style={{ background: '#1a1a2e', color: '#fff', padding: '0 32px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16, height: 60 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>MongoDB Relations Demo</div>
          <div style={{ marginLeft: 8, display: 'flex', gap: 6 }}>
            <span style={{ background: '#4f46e5', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 100 }}>One-to-Many</span>
            <span style={{ background: '#7c3aed', color: '#fff', fontSize: 11, fontWeight: 600, padding: '3px 9px', borderRadius: 100 }}>Many-to-Many</span>
          </div>
        </div>
      </div>

      {/* Schema overview bar */}
      <div style={{ background: '#fff', borderBottom: '1.5px solid #e8eaf0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '12px 32px', display: 'flex', gap: 24, alignItems: 'center', fontSize: 12, color: '#64748b' }}>
          <span>📊 Schema:</span>
          <span><strong style={{ color: '#1d4ed8' }}>Department</strong> <span style={{ color: '#94a3b8' }}>1 →</span> <strong style={{ color: '#1d4ed8' }}>Employee</strong> (one-to-many via <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: 3 }}>departmentId</code>)</span>
          <span style={{ color: '#e2e8f0' }}>|</span>
          <span><strong style={{ color: '#6d28d9' }}>Employee</strong> <span style={{ color: '#94a3b8' }}>↔</span> <strong style={{ color: '#6d28d9' }}>Project</strong> (many-to-many via <code style={{ background: '#f1f5f9', padding: '1px 5px', borderRadius: 3 }}>projectIds[]</code>)</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: '#fff', borderBottom: '1.5px solid #e8eaf0' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px', display: 'flex', gap: 4 }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: tab === t.id ? '3px solid #4f46e5' : '3px solid transparent',
                borderRadius: 0,
                padding: '14px 16px',
                fontWeight: tab === t.id ? 600 : 400,
                color: tab === t.id ? '#4f46e5' : '#64748b',
                fontSize: 14,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 1,
                cursor: 'pointer',
                transform: 'none',
              }}
            >
              <span>{t.label}</span>
              <span style={{ fontSize: 10, color: tab === t.id ? '#818cf8' : '#94a3b8', fontWeight: 400 }}>{t.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 32px' }}>
        {tab === 'departments' && <Departments />}
        {tab === 'employees'   && <Employees />}
        {tab === 'projects'    && <Projects />}
      </div>
    </div>
  )
}
