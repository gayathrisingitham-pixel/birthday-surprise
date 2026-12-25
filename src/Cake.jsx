import { useEffect, useRef, useState } from 'react'
import { Confetti } from './util.jsx'
const N = 5
export default function Cake({ quiet }) {
  const [lit, setLit] = useState(false), [out, setOut] = useState(0), [msg, setMsg] = useState('')
  const mic = useRef(null)
  const stop = () => { const m = mic.current; if (m) { clearInterval(m.t); m.s.getTracks().forEach(t => t.stop()); m.c.close(); mic.current = null } }
  useEffect(() => stop, [])
  useEffect(() => { if (out >= N) stop() }, [out])
  const listen = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      const c = new AudioContext(), a = c.createAnalyser(); a.fftSize = 1024
      c.createMediaStreamSource(s).connect(a)
      const d = new Uint8Array(a.frequencyBinCount); let hits = 0
      stop()
      mic.current = { s, c, t: setInterval(() => {
        a.getByteFrequencyData(d)
        const low = d.slice(1, 12).reduce((x, y) => x + y, 0) / 11 // blowing = loud low rumble
        hits = low > 170 ? hits + 1 : 0
        if (hits >= 4) { hits = 0; setOut(o => Math.min(N, o + 1)) }
      }, 60) }
      setMsg('Now blow gently into the mic 🌬️')
    } catch { setMsg('No microphone? Use the button below 💗') }
  }
  const light = () => { quiet(); setLit(true); setOut(0); listen() }
  const blow = () => Array.from({ length: N }, (_, i) => setTimeout(() => setOut(o => Math.max(o, i + 1)), i * 300))
  const done = lit && out >= N
  return <>
    <h1>{done ? 'Your wishes deserve to come true. Happy birthday, my girl! 💗' : lit ? 'Make a wish, beautiful girl!' : 'Your birthday cake'}</h1>
    <div className={'cake' + (done ? ' party' : '')}>
      <div className="candles">{Array.from({ length: N }, (_, i) =>
        <span className="candle" key={i}>{lit && (i < out ? <b className="smoke">☁️</b> : <b className="flame" />)}</span>)}</div>
      <div className="tier t1">🍓 🍓 🍓</div><div className="tier t2">💗 ✿ 💗 ✿ 💗</div><div className="tier t3">🎀 🍓 🎀 🍓 🎀</div>
      <div className="plate" />
    </div>
    {!lit || done ? <button onClick={light}>{done ? 'Light them again' : 'Light the candles'}</button>
      : <><p>{msg}</p><button onClick={blow}>Blow the candles</button></>}
    {done && <Confetti />}
  </>
}
