'use client'
import { useEffect } from 'react'

export function PaperSoundControl() {
  return <button type="button" className="paper-sound" data-paper-sound aria-pressed="false">Enable paper sound</button>
}

export function PaperAudio() {
  useEffect(()=>{
    const letter=document.getElementById('invitation')!
    const buttons=document.querySelectorAll<HTMLButtonElement>('[data-paper-sound]')
    const listeners=new AbortController()
    const options={passive:true,signal:listeners.signal}
    let ctx:AudioContext|undefined, paper:AudioBuffer|undefined
    let muted=false, inLetter=false, lastGrain=-1, lastY=scrollY, disposed=false
    function labels() {
      const on=!muted && ctx?.state==='running'
      buttons.forEach(button=>{
        button.textContent=on?'Mute paper sound':'Enable paper sound'
        button.setAttribute('aria-pressed',String(on))
      })
    }
    function unlock() {
      if(muted || disposed) return
      try {
        ctx??=new AudioContext()
        ctx.onstatechange=labels
        if(ctx.state!=='running')void ctx.resume().then(labels).catch(()=>{})
        labels()
      } catch { /* Motion remains usable without audio output. */ }
    }
    document.addEventListener('wheel',event=>{
      if(!ctx && !muted && !event.ctrlKey && (inLetter || (event.target as Element).closest?.('#prelude')))unlock()
    },options)
    function rustle(strength:number) {
      if(!ctx || ctx.state!=='running' || muted || document.hidden || strength<.035)return
      const now=ctx.currentTime
      if(now-lastGrain<.075)return
      lastGrain=now
      if(!paper){
        paper=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.32),ctx.sampleRate)
        const samples=paper.getChannelData(0)
        let smooth=0, fiber=0
        for(let i=0;i<samples.length;i++){
          const noise=Math.random()*2-1
          smooth+=.23*(noise-smooth)
          fiber=Math.random()<.002?1:fiber*.977
          samples[i]=(noise-smooth)*(.18+fiber*.62)+smooth*.46
        }
      }
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain()
      source.buffer=paper
      source.playbackRate.value=.74+Math.random()*.28+strength*.24
      filter.type='lowpass';filter.frequency.value=1600+strength*2500
      gain.gain.setValueAtTime(.0001,now)
      gain.gain.exponentialRampToValueAtTime(.035+strength*.15,now+.025)
      gain.gain.exponentialRampToValueAtTime(.0001,now+.17)
      source.connect(filter).connect(gain).connect(ctx.destination)
      source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()}
      source.start(now,Math.random()*.055)
      source.stop(now+.18)
    }
    function toggle(){
      if(ctx?.state==='running' && !muted){muted=true;void ctx.suspend().catch(()=>{});labels()}
      else {muted=false;unlock()}
    }
    buttons.forEach(b=>b.addEventListener('click',toggle,options))
    function activate(event:Event) {
      const target=event.target as Element
      if(!target.closest?.('[data-paper-sound]') && (target.closest?.('#prelude') || inLetter))unlock()
    }
    for(const name of ['click','touchend','keydown'])document.addEventListener(name,activate,options)
    document.addEventListener('paper-movement',event=>rustle((event as CustomEvent<number>).detail),options)
    const observer=new IntersectionObserver(([entry])=>{inLetter=entry.isIntersecting;lastY=scrollY},{rootMargin:'-15% 0px'})
    observer.observe(letter)
    let lastScroll=performance.now()
    window.addEventListener('scroll',()=>{
      const y=scrollY, time=performance.now()
      const speed=Math.abs(y-lastY)/Math.max(12,time-lastScroll)
      if(inLetter && !document.documentElement.classList.contains('with-prelude')) rustle(Math.min(1,speed*.6))
      lastY=y;lastScroll=time
    },options)
    return ()=>{disposed=true;listeners.abort();observer.disconnect();if(ctx){ctx.onstatechange=null;void ctx.close().catch(()=>{})}}
  },[])
  return null
}
