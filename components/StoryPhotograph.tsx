'use client'
import { useId, useState } from 'react'
import { photoSources, wedding, type EditorialPhoto } from '@/lib/content'

export function StoryPhotograph({photo,title}:{photo:EditorialPhoto & {caption:string},title:string}) {
  const [turned,setTurned]=useState(false)
  const id=useId()
  return <button type="button" className="turn-photo" aria-label={'Turn photograph: '+title}
    aria-pressed={turned} aria-describedby={id+(turned?'-note':'-image')} onClick={()=>setTurned(value=>!value)}>
    <span className="story-frame"><span className="photo-print">
      <span className="print-front" aria-hidden={turned}>
        <img id={id+'-image'} loading="lazy" decoding="async" src={photo.src} srcSet={photoSources(photo.src)}
          sizes="(max-width: 700px) 90vw, 48vw" alt={photo.alt}/>
        <span className="turn-cue">Turn photo ↻</span>
      </span>
      <span className="print-back" aria-hidden={!turned}>
        <span id={id+'-note'} className="print-note">{photo.caption}<span className="print-signature">{wedding.couple}</span></span>
        <span className="turn-cue">Turn back ↶</span>
      </span>
    </span></span>
  </button>
}
