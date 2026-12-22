'use client'
import { useEffect, useRef, useState } from 'react'
import { wedding as w, labels as l, photoSources } from '@/lib/content'
import { CalendarLink, Icon, Monogram, Ornament } from './Marks'

const portraits = w.portraits

export default function Cover() {
  const [slide, setSlide] = useState(0)
  const [visible, setVisible] = useState(0)
  const [loaded, setLoaded] = useState<number[]>([0])
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [soundError, setSoundError] = useState('')
  const audio = useRef<HTMLAudioElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const touch = useRef<[number,number] | null>(null)
  useEffect(() => { if (open) document.querySelector<HTMLAnchorElement>('#main-navigation a')?.focus() }, [open])
  useEffect(() => { if (audio.current) setPlaying(!audio.current.paused) }, [])
  const navigate = (by:number) => setSlide(i => (i + by + portraits.length) % portraits.length)
  useEffect(() => { if (loaded.includes(slide)) setVisible(slide) }, [slide, loaded])
  async function music() {
    if (!audio.current) return
    setSoundError('')
    if (!audio.current.paused) { audio.current.pause(); return }
    try {
      await audio.current.play()
    } catch { setSoundError(l.musicFailed) }
  }
  return <section id="home" className="cover" aria-label={l.cover}
    onTouchStart={e => { touch.current = [e.touches[0].clientX,e.touches[0].clientY] }}
    onTouchEnd={e => {
      if (!touch.current) return
      const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)*1.5) navigate(dx < 0 ? 1 : -1)
      touch.current = null
    }}>
    <div className="cover-photos">{portraits.map((p,i) => (loaded.includes(i) || i === slide) &&
      <img data-portrait={i+1} key={p.src} src={p.src} srcSet={photoSources(p.src)} sizes={i===0?'(max-width:700px) 100svh, 100vw':'(max-width:700px) 100vw, (orientation:portrait) 100vw, 66vw'} alt={p.alt} aria-hidden={visible !== i} fetchPriority={i === 0 ? 'high' : 'auto'}
        className={visible === i ? 'show' : ''} onLoad={() => setLoaded(prev => prev.includes(i) ? prev : [...prev,i])}/>)}</div>
    <div className="cover-shade" aria-hidden="true"/>
    <header className="topbar" onKeyDown={e => { if (e.key === 'Escape' && open) { setOpen(false); toggle.current?.focus() } }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <a className="brand" href="#home" aria-label={w.monogram + ' · Home'}><Monogram/></a>
      <nav id="main-navigation" aria-label={l.navigation} className={open ? 'nav is-open' : 'nav'}>
        {w.nav.map(([label,id]) => <a key={id} href={'#'+id} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <div className="header-actions"><a className="rsvp-pill" href={w.rsvpURL} onClick={() => setOpen(false)}>{l.rsvp}</a>
        <button className="menu-toggle" ref={toggle} aria-label={open ? l.menuClose : l.menuOpen} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'}/></button></div>
    </header>
    <div className="cover-body"><div className="cover-type">
      <div className="eyebrow opening"><Ornament/>{w.opening}<Ornament/></div>
      <h1 tabIndex={-1} aria-label={w.couple}><span>{w.names[0]}</span><i><b/>&amp;<b/></i><span>{w.names[1]}</span></h1>
      <p className="dateline">{w.shortDate}<span className="diamond"/>{w.town}</p>
      <CalendarLink/>
    </div></div>
    <div className="cover-foot">
      <div className="music-wrap"><button className="music-btn" aria-label={playing ? l.pause : l.play} onClick={music}><span className="round"><Icon name={playing ? 'pause' : 'music'}/></span><span>{playing ? l.pause : l.play}</span></button>
        <audio id="wedding-music" preload="none" loop ref={audio} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setSoundError(l.musicFailed) }}><source src={w.audio} type="audio/mpeg"/></audio>
        <span role="status" className="sound-error">{soundError}</span></div>
      <a className="scroll-cue" href="#invitation" aria-label={l.scrollTo}><span>{l.scroll}</span><Icon name="down"/></a>
      <div className="slides"><span className="slide-count" aria-live="polite" aria-atomic="true"><span className="sr">{l.photo} </span>{String(visible+1).padStart(2,'0')}<b/><span className="sr">{l.of} </span>{String(portraits.length).padStart(2,'0')}</span>
        <button className="round" aria-label={l.previous} onClick={() => navigate(-1)}><Icon name="left"/></button>
        <button className="round" aria-label={l.next} onClick={() => navigate(1)}><Icon name="right"/></button></div>
    </div>
  </section>
}
