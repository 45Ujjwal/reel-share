import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'bestie123'

export default function Admin() {
  const [authed, setAuthed] = useState(false)
  const [pw, setPw] = useState('')
  const [pwError, setPwError] = useState(false)
  const [reels, setReels] = useState([])
  const [url, setUrl] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedId, setSavedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => { if (authed) fetchReels() }, [authed])

  async function fetchReels() {
    const { data } = await supabase.from('reels').select('*').order('created_at', { ascending: false })
    setReels(data || [])
  }

  function handleLogin(e) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) { setAuthed(true); setPwError(false) }
    else { setPwError(true); setPw('') }
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!url.trim()) return
    setSaving(true)
    const { data } = await supabase
      .from('reels')
      .insert([{ url: url.trim(), note: note.trim(), reactions: {} }])
      .select().single()
    setSaving(false)
    setUrl(''); setNote('')
    setSavedId(data?.id)
    setTimeout(() => setSavedId(null), 2000)
    fetchReels()
  }

  async function handleDelete(id) {
    setDeletingId(id)
    await supabase.from('reels').delete().eq('id', id)
    setReels(prev => prev.filter(r => r.id !== id))
    setDeletingId(null)
  }

  const inputStyle = {
    background: '#1a1a1a', border: '1px solid #333', borderRadius: 10,
    color: '#f0f0f0', padding: '12px 16px', fontSize: 14, width: '100%',
    fontFamily: 'var(--font-body)',
  }
  const btnPrimary = {
    background: 'linear-gradient(135deg, #7b2fff, #ff3cac)',
    color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 700,
    fontSize: 14, padding: '12px 24px', borderRadius: 10,
    border: 'none', cursor: 'pointer', letterSpacing: '0.04em',
  }

  if (!authed) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: '#ff3cac', letterSpacing: '0.1em', marginBottom: 10 }}>ADMIN</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, marginBottom: 32 }}>Who's there? 👀</h1>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input type="password" placeholder="Password" value={pw}
            onChange={e => setPw(e.target.value)}
            style={{ ...inputStyle, borderColor: pwError ? '#ff3cac' : '#333' }} autoFocus />
          {pwError && <p style={{ color: '#ff3cac', fontSize: 13 }}>Wrong password bestie 💀</p>}
          <button type="submit" style={btnPrimary}>Let me in</button>
        </form>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 80px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', padding: '48px 20px 0' }}>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 13, color: '#ff3cac', letterSpacing: '0.1em', marginBottom: 8 }}>ADMIN PANEL</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 800, marginBottom: 36 }}>Drop a Reel 🎬</h1>

        <form onSubmit={handleAdd} style={{
          background: '#111', border: '1px solid #2a2a2a', borderRadius: 16,
          padding: 24, display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 40,
        }}>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 6, fontWeight: 500 }}>Instagram Reel URL</label>
            <input type="url" placeholder="https://www.instagram.com/reel/..."
              value={url} onChange={e => setUrl(e.target.value)} style={inputStyle} required />
          </div>
          <div>
            <label style={{ fontSize: 12, color: '#888', display: 'block', marginBottom: 6, fontWeight: 500 }}>Your note (optional)</label>
            <textarea placeholder="omg watch this 💀" value={note}
              onChange={e => setNote(e.target.value)} rows={2}
              style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.6 : 1 }}>
            {savedId ? '✓ Saved!' : saving ? 'Saving...' : 'Save Reel →'}
          </button>
        </form>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
          All Reels ({reels.length})
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {reels.map(reel => (
            <div key={reel.id} style={{
              background: '#111', border: '1px solid #2a2a2a', borderRadius: 12,
              padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14,
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, color: '#f0f0f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {reel.url}
                </p>
                {reel.note && (
                  <p style={{ fontSize: 12, color: '#666', marginTop: 3, fontStyle: 'italic' }}>"{reel.note}"</p>
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  {Object.entries(reel.reactions || {}).filter(([, v]) => v > 0).map(([emoji, count]) => (
                    <span key={emoji} style={{ fontSize: 12, background: '#1a1a1a', border: '1px solid #333', borderRadius: 20, padding: '2px 8px', color: '#888' }}>
                      {emoji} {count}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={() => handleDelete(reel.id)} disabled={deletingId === reel.id}
                style={{
                  background: 'rgba(255,60,172,0.1)', border: '1px solid rgba(255,60,172,0.25)',
                  borderRadius: 8, color: '#ff3cac', fontSize: 13, padding: '8px 14px',
                  cursor: 'pointer', fontFamily: 'var(--font-body)', flexShrink: 0,
                }}>
                {deletingId === reel.id ? '...' : 'Delete'}
              </button>
            </div>
          ))}
          {reels.length === 0 && (
            <p style={{ color: '#444', fontSize: 14, textAlign: 'center', padding: '40px 0' }}>No Reels yet. Add the first one ↑</p>
          )}
        </div>
      </div>
    </div>
  )
}
