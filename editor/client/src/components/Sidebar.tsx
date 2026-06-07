import { Link, useLocation } from 'react-router-dom'
import { Plus, LayoutDashboard, ListMusic, FileEdit, BookOpen, Files, Settings, HelpCircle, User } from 'lucide-react'

const MAIN_LINKS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Podcast Queue', to: '/queue', icon: ListMusic },
  { label: 'Editor', to: '/editor', icon: FileEdit }, // Just as an example route
  { label: 'Collections', to: '/collections', icon: BookOpen },
  { label: 'Published', to: '/published', icon: Files },
]

const BOTTOM_LINKS = [
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Support', to: '/support', icon: HelpCircle },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside style={{
      width: '260px',
      background: '#000000',
      borderRight: '1px solid #222',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      padding: '24px 0',
      boxSizing: 'border-box'
    }}>
      {/* Logo Area */}
      <div style={{ padding: '0 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{ width: '32px', height: '32px', background: '#111', borderRadius: '6px', border: '1px solid #333', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5v14M7 8v8M22 9v6M2 10v4" />
            </svg>
          </div>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em' }}>
            VibeStream
          </span>
        </div>
        <div style={{ color: '#888', fontSize: '12px', fontWeight: 500, marginLeft: '2px' }}>
          Audio Management
        </div>
      </div>

      {/* New Podcast Button */}
      <div style={{ padding: '0 24px', marginBottom: '32px' }}>
        <button style={{ 
          width: '100%', 
          background: '#e5e5e5', 
          border: 'none', 
          borderRadius: '4px', 
          padding: '10px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '8px',
          color: '#000',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer'
        }}>
          <Plus size={16} /> New Podcast
        </button>
      </div>

      {/* Main Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {MAIN_LINKS.map(({ label, to, icon: Icon }) => {
          // simple active logic
          const active = location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
          return (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '12px 24px',
                color: active ? '#fff' : '#a3a3a3',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: active ? 500 : 400,
                background: active ? '#1a1a1a' : 'transparent',
                borderRight: active ? '3px solid #fff' : '3px solid transparent',
              }}
            >
              <Icon size={18} color={active ? '#fff' : '#737373'} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Nav */}
      <div style={{ padding: '24px 0 0 0', marginTop: 'auto' }}>
        <div style={{ height: '1px', background: '#222', margin: '0 24px 16px 24px' }} />
        
        {BOTTOM_LINKS.map(({ label, to, icon: Icon }) => {
          const active = location.pathname.startsWith(to)
          return (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '12px 24px',
                color: active ? '#fff' : '#a3a3a3',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: active ? 500 : 400,
                background: active ? '#1a1a1a' : 'transparent',
                borderRight: active ? '3px solid #fff' : '3px solid transparent',
              }}
            >
              <Icon size={18} color={active ? '#fff' : '#737373'} />
              {label}
            </Link>
          )
        })}

        {/* Profile */}
        <div style={{ padding: '16px 24px 0 24px', display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
          <div style={{ width: '28px', height: '28px', background: '#1f1f1f', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={14} color="#888" />
          </div>
          <span style={{ color: '#888', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>EDITOR PROFILE</span>
        </div>
      </div>
    </aside>
  )
}
