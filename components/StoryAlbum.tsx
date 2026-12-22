'use client'
import { useRef, useState } from 'react'
import { editorial, photoSources, wedding } from '@/lib/content'
import { Icon, Ornament } from './Marks'

const album = editorial.stories.flatMap(story => story.photos)
const number = (i:number) => String(i+1).padStart(2,'0')

export function StoryAlbum() {
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<[number,number] | null>(null)
  const [index,setIndex] = useState(0)
  const [turned,setTurned] = useState(false)
  const photo = album[index]
  function show(i:number) {
    setTurned(false)
    setIndex((i+album.length)%album.length)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  return <>
    <p className="album-hint">Open a photograph and turn it over for a note from us.</p>
    {editorial.stories.map(({title,text,photos})=>
      <article className="story-spread" key={title}>
        {photos.map((item,i)=>{
          const n=album.indexOf(item)
          return <button type="button" className="album-tile" key={item.src} aria-haspopup="dialog"
            aria-label={'Open photograph '+number(n)+'. '+item.alt} onClick={()=>show(n)}>
            <img loading="lazy" decoding="async" src={item.src} srcSet={photoSources(item.src)}
              sizes={i===0?'(max-width: 760px) 96vw, 45vw':'(max-width: 760px) 46vw, 24vw'} alt={item.alt}/>
            <span aria-hidden="true">{number(n)}</span>
          </button>
        })}
        <div className="story-copy"><Ornament/><h3>{title}</h3><p>{text}</p></div>
      </article>)}
    <dialog className="album-view" ref={dialog} aria-label="Our story photo album" data-lenis-prevent
      onKeyDown={event=>{
        if(event.key==='ArrowRight') show(index+1)
        if(event.key==='ArrowLeft') show(index-1)
      }}>
      <div className="album-bar">
        <span aria-live="polite">{number(index)} / {album.length.toString().padStart(2,'0')}</span>
        <button type="button" aria-label="Close album" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      </div>
      <div className="album-stage" onTouchStart={event=>{
        const t=event.touches[0]
        touch.current=event.touches.length===1?[t.clientX,t.clientY]:null
      }} onTouchEnd={event=>{
        if(!touch.current) return
        const [x,y]=touch.current
        touch.current=null
        const t=event.changedTouches[0], dx=t.clientX-x
        if(Math.abs(dx)>Math.max(45,Math.abs(t.clientY-y)*1.4)) show(index+(dx<0?1:-1))
      }}>
        <button className="album-print" type="button" aria-pressed={turned} aria-label="Turn photograph"
          aria-describedby="album-description" onClick={()=>setTurned(!turned)}>
          <span className="photo-print" key={photo.src}>
            <img className="print-front" aria-hidden={turned} loading="lazy" src={photo.src} alt={photo.alt}/>
            <span className="print-back" aria-hidden={!turned}>
              <Ornament/><span className="print-note">{photo.caption}</span>
              <span className="print-signature">{wedding.couple}</span>
            </span>
          </span>
        </button>
        <span className="sr" id="album-description" aria-live="polite">{turned?photo.caption:photo.alt}</span>
      </div>
      <div className="album-controls">
        <button type="button" aria-label="Previous photograph" onClick={()=>show(index-1)}><Icon name="left"/></button>
        <button type="button" onClick={()=>setTurned(!turned)}>{turned?'See photograph':'Read our note'} <span aria-hidden="true">↻</span></button>
        <button type="button" aria-label="Next photograph" onClick={()=>show(index+1)}><Icon name="right"/></button>
      </div>
    </dialog>
  </>
}
