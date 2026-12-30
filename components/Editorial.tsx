import { StoryAlbum } from './StoryAlbum'
import { EnvelopeModel } from './EnvelopeModel'
import { editorial as e, wedding as w, type EditorialPhoto } from '@/lib/content'
import { Monogram, Ornament, PinLink } from './Marks'
import { Threadwork } from './Threadwork'

export function Story() {
  if (!e.stories.length) return null
  return <section className="story" id="story"><div className="story-inner">
    <div className="story-heading"><h2>{e.storyTitle}</h2><span aria-hidden="true"/><Ornament/></div>
    <StoryAlbum/>
  </div></section>
}
export function Heritage() {
  return <section className="heritage" id="heritage">
    <div className="heritage-photo">
      <img src="/images/heritage/textiles.webp" srcSet="/images/heritage/textiles-840.webp 840w, /images/heritage/textiles.webp 1672w"
        sizes="100vw" width="1672" height="941" loading="lazy" decoding="async"
        alt="Vivid geometric cloth alongside burgundy fabric edged with striped trim and rows of cream and red beads."/>
    </div>
    <div className="heritage-panel">
      <div className="heritage-arch"><div className="heritage-ground"/></div>
      <Threadwork className="upper-threads"/>
      <div className="heritage-copy">
        <h2>{e.heritageTitle.map(line=><span key={line}>{line} </span>)}</h2>
        <div className="heritage-ornament"><Ornament/><span className="diamond"/><Ornament/></div>
        <p>{e.heritageText}</p>
      </div>
      <Threadwork className="lower-threads"/>
    </div>
  </section>
}
export function OptionalPhotography({attirePhotos=e.attirePhotos,venuePhoto=e.venuePhoto}:{
  attirePhotos?:EditorialPhoto[], venuePhoto?:EditorialPhoto|null
}={}) {
  return <>{attirePhotos.length>0 && <section className="attire-gallery" aria-label="Traditional attire inspiration">
    <h2>Traditional attire</h2><div className="attire-window" tabIndex={0} aria-label="Browse attire photographs"><div className="attire-track">{attirePhotos.map(p=>
      <figure key={p.src}><img src={p.src} loading="lazy" alt={p.alt}/>{p.caption && <figcaption>{p.caption}</figcaption>}</figure>)}</div></div></section>}
    {venuePhoto && <section className="venue"><div className="venue-frame"><img src={venuePhoto.src} alt={venuePhoto.alt} loading="lazy"/></div>
      <div className="venue-copy"><h2>{w.town}</h2><PinLink/></div></section>}</>
}
export function Envelope() {
  return <div className="envelope-scene">
    <button type="button" className="open-envelope" aria-controls="reply-paper" aria-label="Open RSVP invitation">
      <EnvelopeModel/>
      <span className="open-label">Open invitation <span aria-hidden="true">↗</span></span>
    </button>
  </div>
}
export function Closing() {
  return <section className="closing"><img className="closing-photo" src={e.getaway.src} srcSet={e.getaway.srcSet} sizes="100vw" alt={e.getaway.alt} loading="lazy"/>
    <div className="closing-copy"><Ornament/><h2>{e.closing}</h2><p>{w.letter.closing}<i>{w.couple}</i></p><Monogram/></div>
    <div className="weave" aria-hidden="true"/></section>
}
