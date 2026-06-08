import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import ReelCard from '../components/ReelCard.jsx'

export default function Feed() {
  const [reels, setReels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchReels()
    const channel = supabase
      .channel('reels-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reels' }, () => {
        fetchReels()
      })
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  async function fetchReels() {
    const { data } = await supabase
      .from('reels')
      .select('*')
      .order('created_at', { ascending: false })
    setReels(data || [])
    setLoading(false)
  }

  function handleReactionUpdate(id, updated) {
    setReels(prev => prev.map(r => r.id === id ? { ...r, reactions: updated } : r))
  }

  return (
    <div style={{ minHeight: '100vh', padding: '0 0 80px' }}>
      <div style={{ padding: '48px 24px 32px', maxWidth: 520, margin: '0 auto' }}>
        <p style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em', fontFamily: 'var(--font-display)', marginBottom: 10 }}>
          JUST FOR YOU ✦
        </p>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(32px, 8vw, 52px)',
          fontWeight: 800, lineHeight: 1.05,
          background: 'linear-gradient(135deg, var(--text) 40%, var(--text2))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          backgroundClip: 'text', marginBottom: 12,
        }}>
          Reels your bestie<br />saved for you
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>
          No Instagram needed. Just watch, react, vibe.
        </p>
      </div>

      <div style={{ maxWidth: 520, margin: '0 auto', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} style={{
              height: 480, background: 'var(--bg2)', borderRadius: 'var(--radius)',
              border: '1px solid var(--border)', animation: 'pulse 1.5s ease infinite',
              animationDelay: `${i * 0.15}s`,
            }} />
          ))
        ) : reels.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text3)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🫙</div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Nothing yet...</p>
            <p style={{ fontSize: 13, marginTop: 8 }}>Your bestie is about to cook 🔥</p>
          </div>
        ) : (
          reels.map((reel, i) => (
            <div key={reel.id} style={{ animationDelay: `${i * 0.08}s` }}>
              <ReelCard reel={reel} onReactionUpdate={handleReactionUpdate} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
