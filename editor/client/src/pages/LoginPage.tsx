import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/')
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0a', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: '400px', padding: '0 24px' }}>
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
            <span style={{ color: '#00b4b6', fontSize: '22px' }}>⟁</span>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>VibeStream Console</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            Editorial Sign In
          </h1>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Access restricted to editors and administrators.
          </p>
        </div>

        <form onSubmit={handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#555', marginBottom: '8px' }}>
              Email
            </label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)} required
              placeholder="editor@vibestream.io"
              style={{
                width: '100%', padding: '10px 14px', boxSizing: 'border-box',
                background: '#111', border: '1px solid #222', borderRadius: '8px',
                color: '#ededed', fontSize: '14px', outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = '#333')}
              onBlur={e => (e.target.style.borderColor = '#222')}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#555', marginBottom: '8px' }}>
              Password
            </label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)} required
              placeholder="••••••••"
              style={{
                width: '100%', padding: '10px 14px', boxSizing: 'border-box',
                background: '#111', border: '1px solid #222', borderRadius: '8px',
                color: '#ededed', fontSize: '14px', outline: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = '#333')}
              onBlur={e => (e.target.style.borderColor = '#222')}
            />
          </div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '10px 14px', color: '#f87171', fontSize: '13px' }}>
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '11px', background: loading ? '#333' : '#ededed',
              color: '#000', border: 'none', borderRadius: '8px', fontWeight: 600,
              fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', marginTop: '4px',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In to Console'}
          </button>
        </form>
      </div>
    </div>
  )
}
