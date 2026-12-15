import { Monogram } from './Marks'
import { PaperSoundControl } from './PaperAudio'
import { EnvelopeModel } from './EnvelopeModel'

// Stepped contours cross pairs of straight warp lines. Both ends mirror across the centre.
export function Threadwork({className=''}:{className?:string}) {
  return <svg className={'threadwork '+className} viewBox="0 0 960 134" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(960 0) scale(-1 1)':undefined}>
      {[0,7,14].map(inset=><path key={inset} pathLength="1" d={'M-12 '+(24+inset)+'h94v12h21v12h21v12h32v-12h21v-12h21v-12h62l39 39h44l28-28h45l43 43h19'} />)}
      <path pathLength="1" d="M-12 96h76l30-30h16m-122 36h79l30-30h14m71-8h30l26 26h35l20-20h22m20 25h36l19-19h49l22 22h43"/>
      {[28,140,232,348,430].map((x,i)=><g key={x} transform={'translate('+x+' '+(i%2?86:16)+')'}><path pathLength="1" d="m-12 0 12-10L12 0 0 10Z"/><path pathLength="1" d="m-5 0 5-4 5 4-5 4Z"/></g>)}
    </g>)}
    <path pathLength="1" d="m461 66 19-19 19 19-19 19zm9 0 10-10 10 10-10 10z"/>
  </svg>
}

export function Prelude() {
  return <div id="prelude" data-lenis-prevent="" aria-label="Welcome" role="region">
    <button type="button" id="enter-invitation" aria-label="Open invitation">
      <span className="welcome-monogram" aria-hidden="true">
        <Threadwork/><Monogram/><Threadwork/>
      </span>
      <EnvelopeModel letter/>
      <span className="welcome-label">Open invitation <span aria-hidden="true">→</span>
        <small className="scroll-hint">Scroll to open</small><small className="swipe-hint">Swipe up to open</small>
      </span>
    </button>
    <PaperSoundControl/>
  </div>
}
