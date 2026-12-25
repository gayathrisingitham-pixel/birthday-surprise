import { useEffect, useRef, useState } from 'react'
import { useStored, shuffle, Confetti } from './util.jsx'
function Catch() {
  const [g, setG] = useState(null), x = useRef(50), [best, setBest] = useStored('best-catch', 0)
  const on = g && g.t > 0
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setG(p => {
      let score = p.score
      const hearts = p.hearts.map(h => ({ ...h, y: h.y + 3 })).filter(h => {
        if (h.y >= 84 && h.y < 95 && Math.abs(h.x - x.current) < 12) { score++; return false }
        return h.y < 100
      })
      const n = p.n + 1
      if (n % 10 === 0) hearts.push({ id: n, x: 8 + Math.random() * 84, y: 0 })
      return { hearts, score, n, t: 30 - Math.floor(n / 20), x: x.current }
    }), 50)
    const key = e => { if (e.key === 'ArrowLeft') x.current = Math.max(5, x.current - 7); if (e.key === 'ArrowRight') x.current = Math.min(95, x.current + 7) }
    addEventListener('keydown', key)
    return () => { clearInterval(id); removeEventListener('keydown', key) }
  }, [on])
  useEffect(() => { if (g && g.t <= 0) setBest(b => Math.max(b, g.score)) }, [on])
  const move = e => { const r = e.currentTarget.getBoundingClientRect(); x.current = Math.min(95, Math.max(5, (e.clientX - r.left) / r.width * 100)) }
  return <div className="card">
    <p>Score {g?.score ?? 0} · Time {g?.t ?? 30}s · Best {best}</p>
    <div className="sky" onPointerMove={move} onPointerDown={move}>
      {on && g.hearts.map(h => <span key={h.id} style={{ left: h.x + '%', top: h.y + '%' }}>💗</span>)}
      <span style={{ left: (g?.x ?? 50) + '%', top: '88%' }}>🧺</span>
    </div>
    {!on && <button onClick={() => setG({ hearts: [], score: 0, n: 0, t: 30, x: x.current })}>{g ? `You caught ${g.score}! Play again` : 'Start catching'}</button>}
  </div>
}
function Hidden() {
  const fresh = () => ({ h: shuffle([...Array(16).keys()]).slice(0, 3), open: [] })
  const [s, set] = useState(fresh)
  const found = s.open.filter(i => s.h.includes(i)).length
  return <div className="card"><p>{found === 3 ? `You found all my hearts in ${s.open.length} tries! 🥹` : `${found}/3 found. ${s.open.length && !s.h.includes(s.open.at(-1)) ? 'Nope, just a crumb 🙈' : 'Tap a box!'}`}</p>
    <div className="grid">{[...Array(16).keys()].map(i =>
      <button key={i} disabled={found === 3 || s.open.includes(i)} onClick={() => set({ ...s, open: [...s.open, i] })}>{s.open.includes(i) ? (s.h.includes(i) ? '💖' : '🌸') : '🎀'}</button>)}</div>
    <button onClick={() => set(fresh())}>New hiding spots</button>{found === 3 && <Confetti />}</div>
}
function Match() {
  const icons = ['🎀', '💗', '🌷', '🎂', '⭐', '🧸']
  const fresh = () => ({ cards: shuffle([...icons, ...icons]), up: [], done: [], moves: 0 })
  const [s, set] = useState(fresh), [best, setBest] = useStored('best-match', 0)
  const flip = i => {
    if (s.up.length === 2 || s.up.includes(i) || s.done.includes(i)) return
    const up = [...s.up, i]
    set({ ...s, up, moves: s.moves + (up.length === 2) })
  }
  useEffect(() => {
    if (s.up.length < 2) return
    const t = setTimeout(() => set(p => ({ ...p, up: [], done: p.cards[p.up[0]] === p.cards[p.up[1]] ? [...p.done, ...p.up] : p.done })), 700)
    return () => clearTimeout(t)
  }, [s.up])
  const win = s.done.length === 12
  useEffect(() => { if (win) setBest(b => b ? Math.min(b, s.moves) : s.moves) }, [win])
  return <div className="card"><p>{win ? `Genius! Done in ${s.moves} moves 🎉` : `Moves ${s.moves}`} · Best {best || '–'}</p>
    <div className="grid">{s.cards.map((c, i) => <button key={i} onClick={() => flip(i)}>{s.up.includes(i) || s.done.includes(i) ? c : '♡'}</button>)}</div>
    <button onClick={() => set(fresh())}>Shuffle again</button>{win && <Confetti />}</div>
}
export default function Games() {
  const [g, set] = useState(0)
  return <><h1>Little games arcade</h1>
    <div className="row">{['Catch the hearts', 'Hidden heart', 'Memory match'].map((n, i) => <button key={n} className={g === i ? '' : 'soft'} onClick={() => set(i)}>{n}</button>)}</div>
    {[<Catch />, <Hidden />, <Match />][g]}</>
}
