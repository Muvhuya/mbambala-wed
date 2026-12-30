import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

export function mountMotion() {
  gsap.registerPlugin(ScrollTrigger,SplitText)
  ScrollTrigger.config({ignoreMobileResize:true})
  const media=gsap.matchMedia()
  media.add({
    motion:'(prefers-reduced-motion: no-preference)',
    desktop:'(min-width: 901px)',
    wheel:'(hover: hover) and (pointer: fine)'
  },context=>{
    if (!context.conditions?.motion) return
    const desktop=Boolean(context.conditions.desktop)
    // Smooth wheel deltas on the GSAP clock. Leave touch inertia and hash links to the browser.
    const lenis=context.conditions.wheel ? new Lenis({
      lerp:.095, wheelMultiplier:.92, syncTouch:false, autoRaf:false, anchors:false
    }) : null
    const tick=(time:number)=>lenis?.raf(time*1000)
    if (lenis) {lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(tick)}
    const scrub=(trigger:string|Element,start='top bottom',end='bottom top')=>({trigger,start,end,scrub:lenis ? true : .22})
    const enter=(trigger:string|Element,start='top 88%')=>({trigger,start,once:true})
    const reveal=(targets:gsap.TweenTarget,trigger:string|Element)=>gsap.from(targets,{y:desktop?24:12,opacity:.68,duration:1,stagger:.08,ease:'power3.out',scrollTrigger:enter(trigger)})
    const hero=gsap.timeline({scrollTrigger:scrub('.cover','top top','bottom top')})
    hero.to('.cover-photos',{scale:1.06,yPercent:desktop?8:3,ease:'none'},0)
      .to('.cover h1',{opacity:0,yPercent:-12,ease:'power2.inOut'},0)
      .to('.cover-shade',{opacity:.62,ease:'none'},0)

    gsap.timeline({scrollTrigger:scrub('.letter','top bottom','top 30%')})
      .fromTo('.curtains b:first-child',{xPercent:0},{xPercent:-101,ease:'sine.inOut'},0)
      .fromTo('.curtains b:last-child',{xPercent:0},{xPercent:101,ease:'sine.inOut'},0)
    gsap.fromTo('.letter',{'--paper-fold':1},{'--paper-fold':.45,ease:'none',scrollTrigger:{...scrub('.letter','top 75%','bottom 30%'),scrub:.35}})
    const splits=SplitText.create('.letter-text p',{type:'lines',autoSplit:true,aria:'auto',onSplit(self){
      return gsap.from(self.lines,{opacity:.76,y:10,stagger:.08,duration:.85,ease:'power3.out',scrollTrigger:enter(self.elements[0])})
    }})
    gsap.from('.signature i',{clipPath:'inset(0 100% 0 0)',duration:1.15,ease:'power2.inOut',scrollTrigger:enter('.signature')})
    for (const spread of document.querySelectorAll('.story-spread')) {
      reveal(spread.querySelectorAll('.album-tile'),spread)
      reveal(spread.querySelectorAll('.story-copy > *'),spread.querySelector('.story-copy')!)
    }
    const unfold=scrub('.heritage-panel','top bottom','top 15%')
    gsap.from('.heritage-arch',{scaleX:.88,ease:'sine.out',scrollTrigger:unfold})
    gsap.from('.heritage-photo img',{scale:1.08,ease:'none',scrollTrigger:scrub('.heritage')})
    gsap.from('.heritage-ground',{scaleY:.08,ease:'power2.inOut',scrollTrigger:scrub('.heritage-panel','top bottom','top 35%')})
    // Each path has length 1, so rounding the offset would skip the drawing animation.
    gsap.fromTo('.heritage .threadwork path',
      {strokeDasharray:1,strokeDashoffset:1},
      {strokeDashoffset:0,autoRound:false,ease:'none',scrollTrigger:scrub('.heritage-panel','top 94%','center 52%')})
    reveal('.heritage h2 span, .heritage-ornament, .heritage-copy p','.heritage-copy')
    gsap.fromTo('.detail-panel',{backgroundColor:'#fff8ea'},{backgroundColor:'#580e23',ease:'none',scrollTrigger:scrub('.details','top bottom','top 72%')})
    for (const row of document.querySelectorAll('.detail-inner dl > div')) {
      reveal(row,row)
      gsap.from(row.querySelector('.detail-rule'),{scaleX:0,duration:1.1,ease:'power2.inOut',scrollTrigger:enter(row)})
      for (const shape of row.querySelectorAll<SVGGeometryElement>('svg path, svg rect, svg circle')) {
        const length=shape.getTotalLength()
        gsap.fromTo(shape,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.95,ease:'power2.inOut',scrollTrigger:enter(row)})
      }
    }
    reveal('.stay-copy > *','.stay-copy')
    gsap.from('.postcard',{y:28,rotation:5,ease:'power2.out',scrollTrigger:scrub('.postcard','top bottom','center 55%')})
    const track=document.querySelector<HTMLElement>('.attire-track')
    if (desktop && track && track.scrollWidth>track.clientWidth) {
      const distance=()=>track.scrollWidth-track.clientWidth
      gsap.to(track,{x:()=>-distance(),ease:'none',scrollTrigger:{trigger:'.attire-gallery',start:'center center',end:()=>'+='+Math.min(innerHeight*1.3,distance()),pin:true,scrub:true,invalidateOnRefresh:true}})
    }
    if (document.querySelector('.venue-frame')) {
      gsap.from('.venue-frame',{clipPath:'inset(20% 22%)',ease:'power2.inOut',scrollTrigger:scrub('.venue','top 94%','top 20%')})
      reveal('.venue-copy > *','.venue-copy')
    }
    gsap.fromTo('.closing-photo',{scale:1},{scale:1.09,ease:'none',scrollTrigger:scrub('.closing')})
    reveal('.closing-copy > *','.closing-copy')

    const stage=document.querySelector<HTMLElement>('.reply-stage')!
    const scene=stage.querySelector<HTMLElement>('.envelope-scene')!
    const button=stage.querySelector<HTMLButtonElement>('.open-envelope')!
    const panel=stage.querySelector<HTMLElement>('.reply-panel')!
    const direct=()=>location.hash==='#rsvp'
    const envelope=gsap.timeline({paused:true,defaults:{ease:'power3.out'},onComplete:()=>{scene.hidden=true;stage.dataset.opened='true';stage.classList.remove('sealed')}})
    if (direct() || panel.contains(document.activeElement) || stage.getBoundingClientRect().top<innerHeight*.25) stage.dataset.opened='true'
    if (stage.dataset.opened!=='true') {
      scene.hidden=false
      stage.classList.add('sealed')
      envelope.set(panel,{opacity:0},0)
        .fromTo(button,{y:12},{y:0,duration:.8},0)
        .to(scene.querySelector('.wax-seal')!,{y:-24,rotation:-9,opacity:0,duration:.55},.48)
        .to(scene.querySelector('.envelope-flap')!,{rotationX:174,duration:.85,ease:'power2.inOut'},.72)
        .to(scene.querySelector('.envelope-note')!,{yPercent:-55,duration:.85},1.05)
        .to('.open-label',{opacity:0,duration:.3},1.15)
        .to(scene,{opacity:0,duration:.55},1.5)
        .fromTo(panel,{scale:.76,y:25},{scale:1,y:0,opacity:1,duration:1,ease:'power3.out'},1.5)
      ScrollTrigger.create({trigger:button,start:'center 82%',once:true,onEnter:()=>envelope.play()})
    }
    const finish=()=>{if(stage.classList.contains('sealed')) envelope.progress(1)}
    const open=()=>{finish();panel.focus({preventScroll:true})}
    const onHash=()=>{if(direct()) finish()}
    button.addEventListener('click',open)
    panel.addEventListener('focusin',finish)
    window.addEventListener('hashchange',onHash)
    // Form edits and the guest-guide disclosures change downstream trigger positions.
    let frame=0
    const refresh=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh())}
    const observer=new ResizeObserver(refresh)
    observer.observe(panel); observer.observe(document.querySelector('.questions')!)
    let active=true
    document.fonts.ready.then(()=>{if(active) refresh()})
    return ()=>{
      active=false; observer.disconnect(); cancelAnimationFrame(frame); splits.revert()
      button.removeEventListener('click',open);panel.removeEventListener('focusin',finish);window.removeEventListener('hashchange',onHash)
      scene.hidden=false;stage.classList.remove('sealed')
      if(lenis){gsap.ticker.remove(tick);lenis.destroy()}
    }
  })
  return ()=>media.revert()
}
