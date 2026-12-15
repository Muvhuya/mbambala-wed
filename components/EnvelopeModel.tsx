import { wedding } from '@/lib/content'
import { Monogram } from './Marks'

export function EnvelopeModel({letter=false}:{letter?:boolean}={}) {
  return <span className="envelope-model" aria-hidden="true"><span className="envelope-back"/><span className="envelope-note"><Monogram/>{letter && <span className="note-salutation">{wedding.letter.title}</span>}</span>
        <span className="envelope-front"/><span className="envelope-fold"/><span className="envelope-flap"/>
        <span className="wax-seal"><Monogram/></span></span>
}
