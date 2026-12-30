'use client'
import { useState } from 'react'
import { wedding as w } from '@/lib/content'
import { Icon, Ornament, PinLink } from './Marks'

const stay=w.stay

export default function Stay() {
  const [turned,setTurned]=useState(false)
  return <section id="stay" className="stay" aria-labelledby="stay-title">
    <div className="stay-copy">
      <Ornament/>
      <h2 id="stay-title">{stay.heading}</h2>
      <p>{stay.intro}</p>
      <ul>{stay.links.map(link=><li key={link.href}>
        <a href={link.href} target="_blank" rel="noopener noreferrer">
          <span>{link.title}<small>{link.detail}</small></span>
          <Icon name="arrow"/>
        </a>
      </li>)}</ul>
    </div>
    <div className="postcard">
      <button type="button" aria-controls="travel-note" aria-expanded={turned} onClick={()=>setTurned(!turned)}>
        {turned ? stay.back : stay.turn} <span aria-hidden="true">↻</span>
      </button>
      <div className="stay-print" data-turned={turned}>
        <div className="stay-front" aria-hidden={turned}>
          <img src={stay.illustration} srcSet={stay.sources} sizes="(max-width: 800px) 90vw, 40vw"
            alt="" width="1120" height="1120" loading="lazy" decoding="async"/>
          <span>{w.town}</span>
        </div>
        <div className="stay-back" id="travel-note" inert={!turned}>
          <Ornament/>
          <h3>{w.fullDate}</h3>
          <p>{stay.arrival}{w.time}.</p>
          <p>{stay.note}</p>
          <PinLink/>
        </div>
      </div>
    </div>
  </section>
}
