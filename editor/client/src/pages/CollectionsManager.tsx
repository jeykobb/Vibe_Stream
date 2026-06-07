import { FolderPlus, Star, Car, Droplet, Brain, MoreVertical } from 'lucide-react'

const COLLECTIONS = [
  { title: 'Best of 2024', items: '12 Episodes', updated: '2d ago', icon: Star },
  { title: 'Morning Commute', items: '45 Episodes', updated: '1w ago', icon: Car },
  { title: 'Deep Dives', items: '8 Episodes', updated: '3h ago', icon: Droplet },
  { title: 'Focus & Flow', items: '24 Episodes', updated: '1m ago', icon: Brain },
]

export default function CollectionsManager() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '40px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', margin: '0 0 12px 0' }}>Collections Manager</h1>
          <p style={{ fontSize: '15px', color: '#a3a3a3', margin: 0 }}>Curate, organize, and sequence your high-performing series.</p>
        </div>
        <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid #333', borderRadius: '4px', padding: '10px 16px', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
          <FolderPlus size={16} /> Create New Collection
        </button>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
        {COLLECTIONS.map((c) => (
          <div key={c.title} style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '8px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            
            {/* Top gradient / icon */}
            <div style={{ background: 'linear-gradient(to bottom, #2a2a2a, #111)', height: '140px', padding: '24px', display: 'flex', alignItems: 'flex-end' }}>
              <c.icon size={28} color="#fff" />
            </div>

            {/* Bottom info */}
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '20px', fontWeight: 600, letterSpacing: '-0.01em' }}>{c.title}</h3>
                <MoreVertical size={16} color="#888" style={{ cursor: 'pointer' }} />
              </div>
              
              <div style={{ height: '1px', background: '#222', marginBottom: '16px' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ color: '#737373', fontSize: '10px', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>ITEMS</div>
                  <div style={{ color: '#e5e5e5', fontSize: '13px' }}>{c.items}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#737373', fontSize: '10px', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '4px' }}>UPDATED</div>
                  <div style={{ color: '#e5e5e5', fontSize: '13px' }}>{c.updated}</div>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  )
}
