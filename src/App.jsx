import { useRef, useState } from 'react'
import * as C from './config.js'
import { Confetti, Photo, Editable, useStored } from './util.jsx'
import Cake from './Cake.jsx'
import Games from './Games.jsx'

function useMusic() {
  const ref = useRef(null), [on, set] = useState(false)
  const stop = () => { clearInterval(ref.current?.t); ref.current?.c.close(); ref.current = null; set(false) }
  const start = () => {
    if (ref.current) return
    const c = new AudioContext()
    const tune = [392,392,440,392,523,494,0,392,392,440,392,587,523,0,392,392,784,659,523,494,440,0,698,698,659,523,587,523,0,0]
    let i = 0
    ref.current = { c, t: setInterval(() => {
      const f = tune[i++ % tune.length]; if (!f) return
      const o = c.createOscillator(), g = c.createGain()
      o.type = 'triangle'; o.frequency.value = f
      g.gain.setValueAtTime(.12, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .5)
      o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .5)
    }, 380) }
    set(true)
  }
  return { on, start, stop }
}
function Gift({ next, music }) {
  const [open, set] = useState(false)
  return <><h1>HEY BIRTHDAY GIRLLLL!! 🎀</h1><p>Someone has a very special surprise waiting for her...</p>
    <div className={'gift' + (open ? ' open' : '')} aria-hidden><span className="lid">🎀</span><span className="box" /></div>
    {open ? <><div className="note">{C.reveal}</div><button onClick={next}>Let the magic begin</button><Confetti /></>
      : <button onClick={() => { set(true); music.start() }}>Open your surprise 🎁</button>}</>
}
function Memories() {
  const [big, setBig] = useState(null)
  return <><h1>A little corner of our world 💗</h1>
    <div className="gallery">{C.photos.map((p, i) => <figure key={i}><Photo id={i} src={p.src} onOpen={setBig} /><Editable id={'cap' + i} text={p.caption} /></figure>)}</div>
    <h2>Our memory timeline</h2>
    <div className="timeline">{C.timeline.map(([t, d], i) => <div className="card" key={t}><h3>{t}</h3><Editable id={'time' + i} text={d} /><Photo id={'t' + i} src={`photos/t${i + 1}.jpg`} onOpen={setBig} /></div>)}</div>
    {big && <div className="lightbox" onClick={() => setBig(null)}><img src={big} alt="memory, large" /><button>Close</button></div>}</>
}
function Quiz() {
  const [i, setI] = useState(0), [pick, setPick] = useState(null), [score, setScore] = useState(0)
  const [best, setBest] = useStored('best-quiz', 0)
  const q = C.quiz[i]
  if (!q) return <><h1>You're still my favourite human!</h1><p className="note">You scored {score}/{C.quiz.length}. Best: {best}</p><button onClick={() => { setI(0); setScore(0) }}>Play again</button><Confetti /></>
  const choose = n => { setPick(n); if (n === q.a) setScore(score + 1) }
  const next = () => { if (i === C.quiz.length - 1) setBest(Math.max(best, score)); setI(i + 1); setPick(null) }
  return <><h1>Let's test your birthday brain!</h1><div className="card" key={i}><p>Question {i + 1} of {C.quiz.length}</p><h2>{q.q}</h2>
    {q.o.map((o, n) => <button key={o} className={'wide ' + (pick === null ? 'soft' : n === q.a ? 'right' : n === pick ? 'wrong' : 'soft')} disabled={pick !== null} onClick={() => choose(n)}>{o}</button>)}
    {pick !== null && <><p className="note">{pick === q.a ? 'YESSS, you know us too well 😭💗' : 'Excuse me?? Friendship under review 🤨'}</p><button onClick={next}>Next</button></>}</div></>
}
function Letter() {
  const [open, set] = useState(false), [seen, setSeen] = useState([])
  return <><h1>A little letter for you</h1>
    {open ? <Editable id="letter" text={C.letter} className="paper" /> : <button className="envelope" aria-label="Open the letter" onClick={() => set(true)}><span>💗</span></button>}
    <h2>10 things I love about you</h2>
    <div className="loves">{C.loves.map((l, i) => <button key={i} className={'heart' + (seen.includes(i) ? ' seen' : '')} onClick={() => setSeen([...seen, i])}>{seen.includes(i) ? l : i + 1}</button>)}</div></>
}
function Final({ replay }) {
  return <><h1>No matter how far apart we are, you'll always have me.</h1>
    <figure className="hero"><Photo id="us" src={C.finalPhoto} /></figure><p className="note">{C.finalMessage}</p>
    <button onClick={replay}>Replay my birthday surprise</button>
    <footer>Made with so much love, just for you. 💗</footer><Confetti icons={['🎆', '💗', '✨', '🎇', '🌸']} /></>
}
export default function App() {
  const [page, setPage] = useState(0), music = useMusic()
  const go = n => { setPage(n); scrollTo(0, 0) }
  const names = ['🎁 Surprise', '📸 Memories', '😂 Quiz', '🎂 Cake', '🎮 Games', '💌 Letter', '🎀 Finale']
  const pages = [<Gift next={() => go(1)} music={music} />, <Memories />, <Quiz />, <Cake quiet={music.stop} />, <Games />, <Letter />, <Final replay={() => go(0)} />]
  return <div className={'app p' + page}>
    <div className="floaties" aria-hidden>{['💗', '🎀', '✿', '⭐', '♡', '🌸'].map((f, i) => <i key={i} style={{ left: i * 17 + 4 + '%', animationDelay: -i * 3 + 's' }}>{f}</i>)}</div>
    <button className="music soft" onClick={music.on ? music.stop : music.start}>{music.on ? '🔊 Music on' : '🔈 Music off'}</button>
    <main key={page}>{pages[page]}
      {page > 0 && page < 6 && <div className="row"><button className="soft" onClick={() => go(page - 1)}>Back</button><button onClick={() => go(page + 1)}>Next page</button></div>}</main>
    {page > 0 && <nav>{names.map((n, i) => <button key={n} aria-current={i === page} onClick={() => go(i)}>{n}</button>)}</nav>}
  </div>
}
