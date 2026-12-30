import { wedding as w, labels as l } from '@/lib/content'
import { Story, Heritage, OptionalPhotography, Envelope, Closing } from '@/components/Editorial'
import { Prelude } from '@/components/Threadwork'
import Stay from '@/components/Stay'
import Countdown from '@/components/Countdown'
import Motion from '@/components/Motion'
import Cover from '@/components/Cover'
import RSVP from '@/components/RSVP'
import { Icon, Monogram, Ornament, PinLink } from '@/components/Marks'

export default function Home() {
  return <><a className="skip" href="#invitation">{l.skip}</a><Prelude/><main><Cover/><div className="weave" aria-hidden="true"/>
    <section className="letter" id="invitation">
      <div className="curtains" aria-hidden="true"><b/><b/></div>
      <div className="letter-mark" aria-hidden="true"><Ornament/><span className="diamond"/><Ornament/></div>
      <h2>{w.letter.title}</h2>
      <div className="letter-text">{w.letter.paragraphs.map(p => <p key={p}>{p}</p>)}</div>
      <p className="signature"><span>{w.letter.closing}</span><i>{w.couple}</i></p>
    </section>
    <Story/><Heritage/>
    <section id="details" className="details"><div className="detail-photo"><img loading="lazy" decoding="async" width="1024" height="1536"
      src="/images/wedding-day.webp" srcSet="/images/wedding-day-640.webp 640w, /images/wedding-day.webp 1024w"
      sizes="(max-width:700px) 100vw, 50vw" alt="Lungile resting her head on Muvhuya’s shoulder beneath a sunlit tree."/></div>
      <div className="detail-panel"><div className="detail-inner"><Ornament/><h2>{w.detailsTitle}</h2>
        <dl>{([
          ['calendar',l.date,w.fullDate],['clock',l.arrival,w.time + ' · ' + l.timeZone],
          ['pin',l.location,w.location],['attire',l.dress,w.attire]
        ] as const).map(([icon,label,value]) => <div key={label}><span className="detail-rule" aria-hidden="true"/><Icon name={icon}/><div><dt>{label}</dt><dd>{value}</dd>
          {icon === 'pin' && <div className="pin-options"><PinLink/><a href={w.tel}>{w.phoneDisplay}</a></div>}</div></div>)}</dl>
      </div></div>
    </section>
    <OptionalPhotography/><Stay/><Countdown/>
    <section id="faqs" className="guide"><div className="guide-intro"><Ornament/><h2>{w.guide.title}</h2><p>{w.guide.intro}</p>
      <a className="call" href={w.tel}><Icon name="phone"/>{w.phoneDisplay}</a>
      {w.registryURL && <div><a className="call" href={w.registryURL}>{w.guide.registryLabel} <span aria-hidden="true">↗</span></a></div>}</div>
      <div className="questions">{w.guide.entries.map(([q,a],i) => <details key={q}><summary>{q}<span className="expand" aria-hidden="true"/></summary><div className="answer"><p>{a}</p>
        {i === 1 && <p><PinLink/> {l.call} <a href={w.tel}>{w.phoneDisplay}</a>.</p>}</div></details>)}</div>
    </section>
    <section id="rsvp" className="reply-section"><img className="reply-photo" src={w.photos[2].src} alt="" loading="lazy"/>
      <div className="reply-stage"><Envelope/><div className="reply-panel" id="reply-paper" tabIndex={-1}><div className="reply-heading"><Ornament/><h2>{w.rsvp.title}</h2><a className="submit luma-link" href={w.rsvpURL}>RSVP on Luma <span aria-hidden="true">↗</span></a>
        {w.deadline && <p>{l.deadline} {w.deadline}.</p>}</div><details className="direct-reply"><summary>Reply directly to the couple</summary><p>{w.rsvp.intro}</p><RSVP/></details></div></div></section>
    <Closing/>
  </main><footer><a href="#home" aria-label={l.home}><Monogram/></a><p className="dateline">{w.shortDate}<span className="diamond"/>{w.town}</p><a className="back" href="#home">{l.back} <Icon name="up"/></a></footer><Motion/></>
}
