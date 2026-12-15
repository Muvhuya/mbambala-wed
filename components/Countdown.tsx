'use client'
import { useEffect, useState } from 'react'
import { wedding as w, editorial } from '@/lib/content'
import { Ornament } from './Marks'
const target = Date.parse(w.arrivalUTC)
const units = ['Days','Hours','Minutes','Seconds']
export default function Countdown() {
  const [remaining,setRemaining]=useState<number|null>(null)
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>
    function tick() {
      clearTimeout(timer)
      const delta=target-Date.now()
      setRemaining(Math.max(0,Math.ceil(delta/1000)))
      if (delta>0 && !document.hidden) timer=setTimeout(tick,(delta%1000 || 1000)+12)
    }
    tick()
    document.addEventListener('visibilitychange',tick)
    return ()=>{clearTimeout(timer); document.removeEventListener('visibilitychange',tick)}
  },[])
  const seconds=remaining ?? 0
  const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
  return <section className="countdown" id="countdown"><Ornament/>
    {remaining===0 ? <h2>{editorial.celebration}</h2> : <><h2>{editorial.countdownTitle}</h2>
      <div className="count-units" role="timer" aria-live="off" aria-label={'Time until '+w.time+' on '+w.fullDate}>{units.map((unit,i)=><div key={unit}>
        <span className="digits"><span key={values[i]}>{remaining===null?'–':String(values[i]).padStart(2,'0')}</span></span><small>{unit}</small></div>)}</div></>}
    <p className="count-date">{w.fullDate} <span aria-hidden="true">·</span> {w.time} SAST</p>
  </section>
}
