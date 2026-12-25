import { useEffect, useState } from 'react'
export function useStored(key, init) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { alert('Storage is full. Use files in public/photos instead.') } }, [key, v])
  return [v, set]
}
export const shuffle = a => [...a].sort(() => Math.random() - .5)
export function Confetti({ icons = ['💗', '🎀', '✨', '🌸', '⭐'] }) {
  return <div className="confetti" aria-hidden>{Array.from({ length: 50 }, (_, i) =>
    <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 12) / 6}s` }}>{icons[i % icons.length]}</i>)}</div>
}
export function Photo({ id, src, className = '', onOpen }) {
  const [own, setOwn] = useStored('photo-' + id, null)
  const [bad, setBad] = useState(false)
  const upload = async e => {
    const f = e.target.files[0]; if (!f) return
    const img = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(img.width, img.height))
    const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k })
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    setOwn(c.toDataURL('image/jpeg', .75)); setBad(false)
  }
  const url = own || src
  return <div className={'photo ' + className}>
    {bad && !own ? <div className="empty">📷<br />Add our photo</div> :
      <img src={url} alt="memory" loading="lazy" onError={() => setBad(true)} onClick={() => onOpen?.(url)} />}
    <label className="swap">change photo<input type="file" accept="image/*" hidden onChange={upload} /></label>
  </div>
}
export function Editable({ id, text, className }) {
  const [v, set] = useStored('text-' + id, text)
  return <div className={'edit ' + (className || '')} contentEditable suppressContentEditableWarning onBlur={e => set(e.currentTarget.innerText)}>{v}</div>
}
