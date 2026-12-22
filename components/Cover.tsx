'use client'
import { useEffect, useRef, useState } from 'react'
import { wedding as w, labels as l, photoSources } from '@/lib/content'
import { Icon, Monogram, Ornament } from './Marks'

const portraits = w.portraits

export default function Cover() {
  const [visible, setVisible] = useState(0)
  const [open, setOpen] = useState(false)
  const cover = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const touch = useRef<[number,number] | null>(null)
  useEffect(() => { if (open) document.querySelector<HTMLAnchorElement>('#main-navigation a')?.focus() }, [open])

  function navigate(by:number) {
    const images = cover.current?.querySelectorAll<HTMLImageElement>('[data-portrait]')
    if (!images) return
    setVisible(current => {
      for (let step=1; step<images.length; step++) {
        const next = (current + by*step + images.length) % images.length
        if (images[next].complete && images[next].naturalWidth) return next
      }
      return current
    })
  }

  useEffect(() => {
    let inView = false
    let timer:number | undefined
    function schedule() {
      window.clearInterval(timer)
      if (inView && !document.hidden && !document.documentElement.classList.contains('with-prelude')) {
        timer = window.setInterval(() => navigate(1), 5000)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      schedule()
    })
    observer.observe(cover.current!)
    document.addEventListener('invitation-opened', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
      document.removeEventListener('invitation-opened', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [])

  return <section ref={cover} id="home" className="cover" aria-label={l.cover}
    onTouchStart={e => { touch.current = [e.touches[0].clientX,e.touches[0].clientY] }}
    onTouchEnd={e => {
      if (!touch.current) return
      const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)*1.5) navigate(dx < 0 ? 1 : -1)
      touch.current = null
    }}>
    <div className="cover-photos">{portraits.map((p,i) =>
      <img data-portrait={i+1} key={p.src} src={p.src} srcSet={photoSources(p.src)} sizes={i===0?'(max-width:700px) 100svh, 100vw':'(max-width:700px) 100vw, (orientation:portrait) 100vw, 66vw'} alt={p.alt} aria-hidden={visible !== i} fetchPriority={i === 0 ? 'high' : 'low'}
        className={visible === i ? 'show' : ''}/>)}</div>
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
    </div></div>
    <div className="cover-foot">
      <audio id="wedding-music" preload="none" loop src={w.audio}/>
      <a className="scroll-cue" href="#invitation" aria-label={l.scrollTo}><span>{l.scroll}</span><Icon name="down"/></a>
    </div>
  </section>
}
