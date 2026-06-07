import { Link } from 'react-router-dom'
import { ChevronDown, Link as LinkIcon, Filter } from 'lucide-react'

const QUEUE_ITEMS = [
  {
    id: '1',
    title: 'The Future of Generative UI Models',
    image: 'https://images.unsplash.com/photo-1633412802994-5c058f151b66?auto=format&fit=crop&q=80&w=300',
    duration: '45:20',
    category: 'Technology',
    ingested: '2h ago',
    source: 'rss.techvoices.io/ep-42'
  },
  {
    id: '2',
    title: 'Cold Case: The Silicon Valley Anomaly',
    image: 'https://images.unsplash.com/photo-1605806616949-1e87b487cb2a?auto=format&fit=crop&q=80&w=300',
    duration: '1:12:05',
    category: 'True Crime',
    ingested: '5h ago',
    source: 'mysteries.net/feed/ep104'
  }
]

export default function ReviewQueue() {
  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', margin: '0 0 8px 0' }}>Review Queue</h1>
          <p style={{ fontSize: '14px', color: '#a3a3a3', margin: 0 }}>14 items awaiting editorial review and metadata enrichment.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid #333', borderRadius: '6px', padding: '8px 12px', color: '#e5e5e5', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>
            All Categories
            <ChevronDown size={14} color="#888" />
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid #333', borderRadius: '6px', padding: '8px 12px', color: '#e5e5e5', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>
            Date: Newest First
            <Filter size={14} color="#888" />
          </button>
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {QUEUE_ITEMS.map((item) => (
          <div key={item.id} style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '8px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'flex', gap: '24px' }}>
              {/* Image */}
              <div style={{ width: '140px', height: '140px', borderRadius: '4px', overflow: 'hidden', position: 'relative', flexShrink: 0 }}>
                <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: '#000', border: '1px solid #333', padding: '2px 6px', borderRadius: '4px', color: '#fff', fontSize: '11px', fontWeight: 500 }}>
                  {item.duration}
                </div>
              </div>
              
              {/* Details */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ background: '#1f1f1f', color: '#a3a3a3', fontSize: '11px', fontWeight: 500, padding: '4px 8px', borderRadius: '4px' }}>{item.category}</span>
                  <span style={{ color: '#a3a3a3', fontSize: '12px' }}>Ingested: {item.ingested}</span>
                </div>
                
                <h3 style={{ color: '#fff', fontSize: '24px', fontWeight: 700, margin: '0 0 16px 0', lineHeight: 1.2, letterSpacing: '-0.01em' }}>{item.title}</h3>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: 'auto' }}>
                  <LinkIcon size={14} color="#737373" />
                  <span style={{ color: '#a3a3a3', fontSize: '13px' }}>{item.source}</span>
                </div>
              </div>
            </div>

            <Link 
              to={`/queue/${item.id}`} 
              style={{ display: 'block', width: '100%', textAlign: 'center', background: '#fff', color: '#000', textDecoration: 'none', padding: '10px 0', borderRadius: '6px', fontSize: '14px', fontWeight: 600 }}
            >
              Open in Editor
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
