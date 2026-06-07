import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Search, Bell, RotateCcw } from 'lucide-react'

export function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#000000', color: '#ededed', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <Sidebar />
      <main style={{ flex: 1, height: '100vh', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* Top Header for main content area */}
        <header style={{ height: '64px', borderBottom: '1px solid #222', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 48px', flexShrink: 0, gap: '24px' }}>
          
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

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 0 }}>
              <Bell size={18} />
            </button>
            <button style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: 0 }}>
              <RotateCcw size={18} />
            </button>
          </div>

        </header>

        {/* Content Area */}
        <div style={{ maxWidth: '1200px', margin: '0', padding: '40px 48px', flex: 1 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
