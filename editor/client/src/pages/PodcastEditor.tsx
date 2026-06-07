import { useParams, Link } from 'react-router-dom'
import { useState } from 'react'
import { Play, Sparkles, ChevronDown, Upload, X } from 'lucide-react'

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: '44px', height: '24px', borderRadius: '12px',
        background: checked ? '#fff' : '#333',
        border: 'none', cursor: 'pointer', position: 'relative',
        transition: 'background 0.2s', flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute', top: '2px',
        left: checked ? '22px' : '2px',
        width: '20px', height: '20px',
        borderRadius: '50%', background: checked ? '#000' : '#fff',
        transition: 'left 0.2s',
      }} />
    </button>
  )
}

export default function PodcastEditor() {
  const { id } = useParams<{ id: string }>()
  const [playing, setPlaying] = useState(false)
  const [featured, setFeatured] = useState(true)
  const [explicit, setExplicit] = useState(false)

  return (
    <div style={{ paddingBottom: '80px', fontFamily: 'Inter, sans-serif' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#888', fontSize: '12px', fontWeight: 500 }}>
        <Link to="/queue" style={{ color: '#888', textDecoration: 'none' }}>Drafts</Link>
        <span>›</span>
        <span style={{ color: '#888' }}>System Architecture Deep Dive</span>
      </div>
      
      <h1 style={{ fontSize: '32px', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', marginBottom: '24px' }}>Enrich Metadata</h1>
      <div style={{ height: '1px', background: '#222', marginBottom: '32px' }} />

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px' }}>
        
        {/* Left Column */}
        <div style={{ background: '#050505', border: '1px solid #222', borderRadius: '4px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px' }}>
            <div style={{ width: '100%', aspectRatio: '1', borderRadius: '4px', background: '#111', marginBottom: '16px', overflow: 'hidden' }}>
              <img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=600" alt="Servers" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8, filter: 'grayscale(100%) contrast(120%)' }} />
            </div>

            <p style={{ color: '#888', fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', marginBottom: '4px' }}>Source File: RAW_INTERVIEW_04.WAV</p>
            <h3 style={{ color: '#fff', fontWeight: 700, fontSize: '20px', letterSpacing: '-0.01em', marginBottom: '4px', lineHeight: 1.2 }}>System Architecture<br/>Deep Dive</h3>
            <p style={{ color: '#888', fontSize: '13px', marginBottom: '16px' }}>Duration: 42:15</p>

            {/* Waveform Player */}
            <div style={{ background: '#111', borderRadius: '4px', padding: '12px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <button
                  onClick={() => setPlaying(!playing)}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  <Play size={14} color="#000" fill="#000" style={{ marginLeft: '2px' }} />
                </button>
                {/* Simulated waveform bars */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '2px', height: '24px' }}>
                  {Array.from({ length: 30 }).map((_, i) => (
                    <div key={i} style={{
                      flex: 1, borderRadius: '2px',
                      height: `${20 + Math.sin(i * 0.8) * 12 + Math.random() * 8}%`,
                      background: i < 8 ? '#fff' : '#333',
                      minHeight: '4px',
                    }} />
                  ))}
                </div>
                <span style={{ color: '#888', fontSize: '11px', flexShrink: 0, fontWeight: 500 }}>12:04</span>
              </div>
              <div style={{ height: '3px', background: '#333', borderRadius: '2px', marginTop: '12px' }}>
                <div style={{ width: '25%', height: '100%', background: '#fff', borderRadius: '2px' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div style={{ background: '#050505', border: '1px solid #222', borderRadius: '4px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Episode Title */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '10px', letterSpacing: '0.02em' }}>Episode Title</label>
            <input
              defaultValue="System Architecture Deep Dive: Scaling for Millions"
              style={{ width: '100%', boxSizing: 'border-box', background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '14px 16px', color: '#fff', fontSize: '14px', outline: 'none' }}
            />
          </div>

          {/* Synopsis */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#888', display: 'flex', alignItems: 'center', gap: '6px', letterSpacing: '0.02em' }}>
                Synopsis / Show Notes <Sparkles size={12} color="#fff" />
              </label>
              <button style={{ fontSize: '11px', fontWeight: 600, color: '#888', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.04em' }}>
                Regenerate
              </button>
            </div>
            <textarea
              defaultValue="In this episode, we sit down with leading engineers to deconstruct the challenges of scaling infrastructure to support millions of concurrent users. We cover microservices vs monoliths, database sharding strategies, and the real-world operational complexities of high-availability systems."
              rows={6}
              style={{ width: '100%', boxSizing: 'border-box', background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '16px', color: '#e5e5e5', fontSize: '14px', outline: 'none', resize: 'vertical', lineHeight: 1.6 }}
            />
            <p style={{ color: '#555', fontSize: '11px', textAlign: 'right', marginTop: '8px' }}>AI-Generated draft. Review before publishing.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Tags */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '10px', letterSpacing: '0.02em' }}>Taxonomy Tags</label>
              <div style={{ background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '12px', minHeight: '90px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                  {['Engineering', 'Architecture', 'Backend'].map(tag => (
                    <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#222', color: '#ccc', fontSize: '12px', padding: '6px 10px', borderRadius: '4px' }}>
                      {tag}
                      <button style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={12} /></button>
                    </span>
                  ))}
                </div>
                <input
                  placeholder="Add tag..."
                  style={{ background: 'transparent', border: 'none', outline: 'none', color: '#888', fontSize: '13px', width: '100%', padding: '4px' }}
                />
              </div>
            </div>

            {/* Collection */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '10px', letterSpacing: '0.02em' }}>Assign Collection</label>
              <div style={{ position: 'relative' }}>
                <select
                  defaultValue="tech-talks"
                  style={{ width: '100%', background: '#111', border: '1px solid #222', borderRadius: '4px', padding: '14px 16px', color: '#fff', fontSize: '14px', outline: 'none', appearance: 'none', cursor: 'pointer' }}
                >
                  <option value="tech-talks">Tech Talks Series</option>
                  <option value="best-of">Best of 2024</option>
                  <option value="deep-dives">Deep Dives</option>
                </select>
                <ChevronDown size={16} color="#888" style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>

          <div style={{ height: '1px', background: '#222', margin: '8px 0' }} />

          {/* Distribution Flags */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#888', marginBottom: '16px', letterSpacing: '0.02em' }}>Distribution Flags</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: '#fff', fontSize: '14px', fontWeight: 500, margin: '0 0 4px 0' }}>Featured Episode</p>
                  <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Pin this episode to the top of the collection page.</p>
                </div>
                <Toggle checked={featured} onChange={setFeatured} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ color: '#fff', fontSize: '14px', fontWeight: 500, margin: '0 0 4px 0' }}>Explicit Content Flag</p>
                  <p style={{ color: '#888', fontSize: '12px', margin: 0 }}>Requires viewer discretion. Appends advisory label.</p>
                </div>
                <Toggle checked={explicit} onChange={setExplicit} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div style={{ position: 'fixed', bottom: 0, left: '260px', right: 0, background: '#000', borderTop: '1px solid #222', padding: '16px 32px', display: 'flex', justifyContent: 'flex-end', gap: '16px', zIndex: 100 }}>
        <button style={{ padding: '10px 24px', background: '#000', border: '1px solid #333', borderRadius: '4px', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
          Save Draft
        </button>
        <button style={{ padding: '10px 24px', background: '#fff', border: 'none', borderRadius: '4px', color: '#000', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Upload size={14} />
          Publish Episode
        </button>
      </div>
    </div>
  )
}
