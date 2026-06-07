import { Search, Filter, Mail, Circle } from 'lucide-react'

const USERS = [
  { initials: 'SA', name: 'Sarah Anderson', email: 'sarah.a@audioflow.pro', role: 'Admin', status: 'Active', statusColor: '#22c55e', lastActive: 'Just now' },
  { initials: 'MJ', name: 'Marcus Johnson', email: 'marcus.j@audioflow.pro', role: 'Editor', status: 'Active', statusColor: '#22c55e', lastActive: '2 hours ago' },
  { icon: Mail, name: 'elena.rostov@external.com', email: 'Invited 2 days ago', role: 'Reviewer', status: 'Pending', statusColor: '#737373', lastActive: '-' },
]

export default function SettingsPage() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif', display: 'grid', gridTemplateColumns: '240px 1fr', gap: '64px' }}>
      
      {/* Left Sidebar */}
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 600, color: '#fff', letterSpacing: '-0.01em', margin: '0 0 32px 0' }}>Settings</h1>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {['General', 'Categories', 'Editor Accounts', 'Notifications', 'API Integrations'].map(nav => {
            const active = nav === 'Editor Accounts'
            return (
              <a key={nav} href="#" style={{ 
                display: 'block', 
                padding: '10px 16px', 
                color: active ? '#fff' : '#a3a3a3', 
                textDecoration: 'none', 
                fontSize: '14px', 
                fontWeight: active ? 500 : 400,
                background: active ? '#1f1f1f' : 'transparent',
                borderRadius: '4px',
                borderLeft: active ? '2px solid #fff' : '2px solid transparent',
              }}>
                {nav}
              </a>
            )
          })}
        </nav>
      </div>

      {/* Right Content */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 600, color: '#fff', margin: '0 0 8px 0', letterSpacing: '-0.01em' }}>Editor Accounts</h2>
            <p style={{ fontSize: '14px', color: '#a3a3a3', margin: 0, lineHeight: 1.5, maxWidth: '600px' }}>
              Manage access levels and roles for your editorial team. Ensure least-privilege principles are applied to all reviewers and contributors.
            </p>
          </div>
          <button style={{ background: '#fff', border: 'none', borderRadius: '4px', padding: '10px 16px', color: '#000', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            Invite New Editor
          </button>
        </div>

        {/* 3 Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
          {[
            { title: 'TOTAL SEATS', value: '12', sub: '/ 15' },
            { title: 'ACTIVE EDITORS', value: '8' },
            { title: 'PENDING INVITES', value: '3' },
          ].map(c => (
            <div key={c.title} style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '4px', padding: '24px' }}>
              <div style={{ color: '#a3a3a3', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '16px' }}>{c.title}</div>
              <div style={{ color: '#fff', fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                {c.value}
                {c.sub && <span style={{ color: '#737373', fontSize: '16px', fontWeight: 500 }}>{c.sub}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Table Area */}
        <div style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '4px' }}>
          
          {/* Toolbar */}
          <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #222' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#666' }} />
              <input
                placeholder="Search accounts..."
                style={{
                  width: '100%',
                  background: '#000',
                  border: '1px solid #222',
                  borderRadius: '4px',
                  padding: '8px 12px 8px 36px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid #333', borderRadius: '4px', padding: '8px 16px', color: '#a3a3a3', fontSize: '13px', cursor: 'pointer' }}>
              <Filter size={14} /> Filter
            </button>
          </div>

          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '16px 24px', borderBottom: '1px solid #222' }}>
            <div style={{ color: '#a3a3a3', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>USER</div>
            <div style={{ color: '#a3a3a3', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>ROLE</div>
            <div style={{ color: '#a3a3a3', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>STATUS</div>
            <div style={{ color: '#a3a3a3', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>LAST ACTIVE</div>
          </div>

          {/* Rows */}
          <div>
            {USERS.map((u, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '20px 24px', borderBottom: i < USERS.length - 1 ? '1px solid #222' : 'none', alignItems: 'center' }}>
                
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <div style={{ width: '40px', height: '40px', background: '#1f1f1f', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #333' }}>
                    {u.initials ? (
                      <span style={{ color: '#fff', fontSize: '14px', fontWeight: 600 }}>{u.initials}</span>
                    ) : u.icon ? (
                      <u.icon size={18} color="#a3a3a3" />
                    ) : null}
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontSize: '14px', fontWeight: 500, marginBottom: '2px' }}>{u.name}</div>
                    <div style={{ color: '#737373', fontSize: '13px' }}>{u.email}</div>
                  </div>
                </div>

                <div>
                  <span style={{ background: '#1f1f1f', border: '1px solid #333', color: '#a3a3a3', fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '4px' }}>
                    {u.role}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Circle size={8} fill={u.statusColor} color={u.statusColor} />
                  <span style={{ color: '#e5e5e5', fontSize: '14px' }}>{u.status}</span>
                </div>

                <div style={{ color: '#a3a3a3', fontSize: '14px' }}>
                  {u.lastActive}
                </div>

              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  )
}
