import { Mic, MicOff, Filter, Download, LayoutList, LayoutGrid } from 'lucide-react'
import { useState } from 'react'

const CARDS = [
  { title: 'Total Published', value: '1,248', trend: '+12 this week' },
  { title: 'Total Listens', value: '8.4M', trend: '+24% vs last month' },
  { title: 'Active Features', value: '3', trend: 'Homepage rotation' },
]

const TABLE_DATA = [
  { title: 'The Future of AI in Design', meta: 'S3:E12 • Tech Horizons', date: 'Oct 24, 2023', time: '14:00 UTC', listens: '124.5K', dls: '89.2K', visibility: true, icon: Mic },
  { title: 'Minimalism as a Utility', meta: 'S3:E11 • Design Theory', date: 'Oct 17, 2023', time: '14:00 UTC', listens: '98.2K', dls: '71.0K', visibility: true, icon: Mic },
  { title: 'Legacy Systems Overview', meta: 'S1:E01 • Archive', date: 'Jan 12, 2021', time: 'Archived', listens: '12.1K', dls: '8.4K', visibility: false, icon: MicOff, disabled: true },
]

export default function PublishedEpisodes() {
  const [items, setItems] = useState(TABLE_DATA)

  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '40px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', margin: '0 0 12px 0' }}>Published Episodes</h1>
          <p style={{ fontSize: '14px', color: '#a3a3a3', margin: 0 }}>Manage live content, monitor performance metrics, and control visibility across the platform.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'transparent', border: '1px solid #333', borderRadius: '4px', padding: '10px 16px', color: '#e5e5e5', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            <Filter size={14} /> Filter
          </button>
          <button style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#fff', border: 'none', borderRadius: '4px', padding: '10px 16px', color: '#000', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* 3 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
        {CARDS.map((c) => (
          <div key={c.title} style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '4px', padding: '24px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600, letterSpacing: '0.04em', marginBottom: '8px', textTransform: 'uppercase' }}>{c.title}</div>
            <div style={{ color: '#fff', fontSize: '36px', fontWeight: 700, marginBottom: '24px', letterSpacing: '-0.02em' }}>{c.value}</div>
            <div style={{ color: '#fff', fontSize: '12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 7L13.5 15.5L8.5 10.5L2 17"/><path d="M16 7H22V13"/></svg>
              {c.trend}
            </div>
            {/* Background huge icon placeholder (very faint) */}
            <div style={{ position: 'absolute', right: '24px', top: '24px', opacity: 0.05 }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><circle cx="12" cy="12" r="10"/></svg>
            </div>
          </div>
        ))}
      </div>

      {/* Table Section */}
      <div style={{ background: '#0a0a0a', border: '1px solid #222', borderRadius: '8px' }}>
        
        {/* Table Toolbar */}
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #222' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ color: '#737373', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>SORT BY:</span>
            <select style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '13px', fontWeight: 500, outline: 'none', cursor: 'pointer' }}>
              <option>Newest First</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <LayoutList size={16} color="#e5e5e5" style={{ cursor: 'pointer' }} />
            <LayoutGrid size={16} color="#555" style={{ cursor: 'pointer' }} />
          </div>
        </div>

        {/* Table Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 0.5fr', padding: '16px 24px', borderBottom: '1px solid #222' }}>
          <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600 }}>Episode Name</div>
          <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600 }}>Published Date</div>
          <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600 }}>Stats (L / D)</div>
          <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600 }}>Visibility</div>
          <div style={{ color: '#a3a3a3', fontSize: '12px', fontWeight: 600, textAlign: 'right' }}>Actions</div>
        </div>

        {/* Table Body */}
        <div>
          {items.map((row, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 0.5fr', padding: '20px 24px', borderBottom: '1px solid #222', alignItems: 'center', opacity: row.disabled ? 0.4 : 1 }}>
              
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', background: '#1f1f1f', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <row.icon size={20} color="#a3a3a3" />
                </div>
                <div>
                  <div style={{ color: '#fff', fontSize: '15px', fontWeight: 600, marginBottom: '4px' }}>{row.title}</div>
                  <div style={{ color: '#737373', fontSize: '13px' }}>{row.meta}</div>
                </div>
              </div>

              <div>
                <div style={{ color: '#e5e5e5', fontSize: '14px', marginBottom: '4px' }}>{row.date}</div>
                <div style={{ color: '#737373', fontSize: '13px' }}>{row.time}</div>
              </div>

              <div>
                <div style={{ color: '#fff', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>{row.listens} <span style={{ color: '#737373', fontWeight: 400, fontSize: '12px' }}>Listens</span></div>
                <div style={{ color: '#fff', fontSize: '14px', fontWeight: 500 }}>{row.dls} <span style={{ color: '#737373', fontWeight: 400, fontSize: '12px' }}>DLs</span></div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '20px', borderRadius: '10px', background: row.visibility ? '#3b82f6' : '#333', position: 'relative', cursor: 'pointer' }}>
                  <div style={{ position: 'absolute', top: '2px', left: row.visibility ? '18px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {row.visibility && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                  </div>
                </div>
                <span style={{ color: '#e5e5e5', fontSize: '13px', fontWeight: 500 }}>{row.visibility ? 'Live' : 'Hidden'}</span>
              </div>

              <div style={{ textAlign: 'right' }}>
                {/* Actions placeholder */}
              </div>

            </div>
          ))}
        </div>

        {/* Pagination */}
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: '#a3a3a3', fontSize: '13px' }}>Showing 1 to 10 of 1,248 entries</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{ background: 'transparent', border: '1px solid #333', color: '#737373', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>Prev</button>
            <button style={{ background: '#fff', border: 'none', color: '#000', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>1</button>
            <button style={{ background: 'transparent', border: '1px solid #333', color: '#a3a3a3', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>2</button>
            <button style={{ background: 'transparent', border: '1px solid #333', color: '#a3a3a3', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>3</button>
            <span style={{ color: '#737373', padding: '6px 4px' }}>...</span>
            <button style={{ background: 'transparent', border: '1px solid #333', color: '#a3a3a3', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>125</button>
            <button style={{ background: 'transparent', border: '1px solid #333', color: '#a3a3a3', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}>Next</button>
          </div>
        </div>

      </div>

    </div>
  )
}
