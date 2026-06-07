import { Link, useLocation } from 'react-router-dom'
import { Bell, RotateCcw, CircleUserRound, Search } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Drafts', to: '/queue' },
  { label: 'Reviews', to: '/published' },
  { label: 'Schedule', to: '/collections' },
]

export function Navbar() {
  const location = useLocation()

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: '#000000',
      borderBottom: '1px solid #222',
      display: 'flex',
      alignItems: 'center',
      padding: '0 32px',
      height: '64px',
      gap: '40px',
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', flexShrink: 0 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00b4b6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
        <span style={{ color: '#fff', fontWeight: 700, fontSize: '18px', letterSpacing: '-0.02em' }}>
          VibeStream Console
        </span>
      </Link>

      {/* Nav links */}
      <nav style={{ display: 'flex', gap: '24px', height: '100%' }}>
        {NAV_LINKS.map(({ label, to }) => {
          const active = location.pathname === to || (to === '/queue' && location.pathname === '/')
          return (
            <Link
              key={to}
              to={to}
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '100%',
                fontSize: '13px',
                fontWeight: active ? 600 : 500,
                color: active ? '#ffffff' : '#888888',
                textDecoration: 'none',
                borderBottom: active ? '2px solid #fff' : '2px solid transparent',
                marginBottom: '-1px',
                transition: 'color 0.15s',
              }}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      <div style={{ flex: 1 }} />

      {/* Search */}
      <div style={{ position: 'relative', width: '280px' }}>
        <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
        <input
          placeholder="Search..."
          style={{
            width: '100%',
            background: '#111',
            border: '1px solid #222',
            borderRadius: '6px',
            padding: '8px 12px 8px 36px',
            color: '#fff',
            fontSize: '13px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Icon buttons */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginLeft: '16px' }}>
        <button style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 0 }}>
          <Bell size={18} />
        </button>
        <button style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 0 }}>
          <RotateCcw size={18} />
        </button>
        <button style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 0 }}>
          <CircleUserRound size={18} />
        </button>
      </div>
    </header>
  )
}
