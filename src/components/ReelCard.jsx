import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const EMOJIS = ['😂', '💀', '🫶', '👀', '🔥']

function getWatchedIds() {
  try { return JSON.parse(localStorage.getItem('watched') || '[]') } catch { return [] }
}
function markWatched(id) {
  const ids = getWatchedIds()
  if (!ids.includes(id)) localStorage.setItem('watched', JSON.stringify([...ids, id]))
}

export default function ReelCard({ reel, onReactionUpdate }) {
  const [reactions, setReactions] = useState(reel.reactions || {})
  const [watched, setWatched] = useState(() => getWatchedIds().includes(reel.id))
  const [popping, setPopping] = useState(null)
  const embedRef = useRef(null)
  const isNew = !watched

  useEffect(() => {
    if (window.instgrm) {
      window.instgrm.Embeds.process()
    } else {
      const s = document.createElement('script')
      s.src = 'https://www.instagram.com/embed.js'
      s.async = true
      s.onload = () => window.instgrm?.Embeds.process()
      document.body.appendChild(s)
    }
  }, [reel.url])

  async function handleReact(emoji) {
    const updated = { ...reactions, [emoji]: (reactions[emoji] || 0) + 1 }
    setReactions(updated)
    setPopping(emoji)
    setTimeout(() => setPopping(null), 400)
    await supabase.from('reels').update({ reactions: updated }).eq('id', reel.id)
    onReactionUpdate?.(reel.id, updated)
  }

  function handleWatch() {
    if (!watched) { markWatched(reel.id); setWatched(true) }
  }

  return (
    <div style={{
      background: 'var(--bg2)',
      border: `1px solid ${isNew ? 'rgba(255,60,172,0.35)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)',
      overflow: 'hidden',
      animation: 'fadeUp 0.4s ease both',
    }}>
      <div style={{ padding: '16px 20px 12px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1 }}>
          {isNew && (
            <span style={{
              display: 'inline-block',
              background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
              color: '#fff', fontSize: 10, fontWeight: 700,
              letterSpacing: '0.08em', padding: '3px 10px',
              borderRadius: 20, marginBottom: 8,
              fontFamily: 'var(--font-display)',
            }}>NEW</span>
          )}
          {reel.note && (
            <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.5, fontStyle: 'italic' }}>
              "{reel.note}"
            </p>
          )}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap', marginTop: 2 }}>
          {new Date(reel.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </span>
      </div>

      <div ref={embedRef} onClick={handleWatch} style={{ padding: '0 20px' }}>
        <blockquote
          className="instagram-media"
          data-instgrm-permalink={reel.url}
          data-instgrm-version="14"
          style={{
            background: 'var(--bg3)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', margin: 0,
            maxWidth: '100%', minWidth: 280, width: '100%',
          }}
        />
      </div>

      <div style={{ padding: '14px 20px 18px', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {EMOJIS.map(emoji => (
          <button
            key={emoji}
            onClick={() => handleReact(emoji)}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: reactions[emoji] ? 'rgba(123,47,255,0.15)' : 'var(--bg3)',
              border: `1px solid ${reactions[emoji] ? 'rgba(123,47,255,0.4)' : 'var(--border)'}`,
              borderRadius: 20, padding: '6px 12px', fontSize: 18, color: 'var(--text)',
              transition: 'all 0.15s',
              animation: popping === emoji ? 'pop 0.4s ease' : 'none',
            }}
          >
            <span>{emoji}</span>
            {reactions[emoji] > 0 && (
              <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>
                {reactions[emoji]}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
