'use client'
import { useEffect } from 'react'

export default function Motion() {
  useEffect(()=>{
    const preference=matchMedia('(prefers-reduced-motion: no-preference)')
    let release:(()=>void)|undefined
    let generation=0
    function update() {
      const current=++generation
      release?.()
      release=undefined
      if (preference.matches) {
        void import('@/lib/scroll-motion').then(({mountMotion})=>{
          if (current===generation) release=mountMotion()
        }).catch(()=>{ /* The server-rendered page remains readable without motion. */ })
      }
    }
    update()
    preference.addEventListener('change',update)
    return ()=>{generation++; preference.removeEventListener('change',update);release?.()}
  },[])
  return null
}
