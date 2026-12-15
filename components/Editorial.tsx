import { editorial as e, wedding as w, photoSources, type EditorialPhoto } from '@/lib/content'
import { Monogram, Ornament, PinLink } from './Marks'
import { Threadwork } from './Threadwork'

export function Story() {
  if (!e.stories.length) return null
  return <section className="story" id="story"><div className="story-inner">
    <div className="story-heading"><h2>{e.storyTitle}</h2><span aria-hidden="true"/><Ornament/></div>
    <div className="story-spreads">{e.stories.map(({photo,title,text})=><article className="story-spread" key={title}>
      <div className="story-frame"><img loading="lazy" decoding="async" src={photo.src} srcSet={photoSources(photo.src)} sizes="(max-width: 700px) 90vw, 48vw" alt={photo.alt}/></div>
      <div className="story-copy"><h3>{title}</h3><p>{text}</p></div></article>)}</div>
  </div></section>
}
export function Heritage() {
  return <section className="heritage" id="heritage"><div className="heritage-ground"/><Threadwork className="upper-threads"/>
    <div className="heritage-copy"><div className="heritage-ornament"><Ornament/><span className="diamond"/><Ornament/></div>
      <h2>{e.heritageTitle.map(line=><span key={line}>{line} </span>)}</h2><p>{e.heritageText}</p></div>
    <Threadwork className="lower-threads"/></section>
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
      <span className="envelope-model" aria-hidden="true"><span className="envelope-back"/><span className="envelope-note"><Monogram/></span>
        <span className="envelope-front"/><span className="envelope-fold"/><span className="envelope-flap"/>
        <span className="wax-seal"><Monogram/></span></span>
      <span className="open-label">Open invitation <span aria-hidden="true">↗</span></span>
    </button>
  </div>
}
export function Closing() {
  return <section className="closing"><img className="closing-photo" src={w.photos[0].src} srcSet={photoSources(w.photos[0].src)} sizes="(max-width:700px) 120svh, 100vw" alt="" loading="lazy"/>
    <div className="closing-copy"><Ornament/><h2>{e.closing}</h2><p>{w.letter.closing}<i>{w.couple}</i></p><Monogram/></div>
    <div className="weave" aria-hidden="true"/></section>
}
