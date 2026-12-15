import { wedding as w, labels as l } from '@/lib/content'
export function Monogram() {
  return <span className="monogram" aria-label={w.monogram}>L<span>&amp;</span>M</span>
}
export function Ornament() {
  return <svg className="ornament" aria-hidden="true" width="57" height="13" viewBox="0 0 57 13" fill="none" stroke="currentColor" strokeWidth=".9"><path d="M0 6.5h24m3 0 4-4 4 4-4 4zm8 0 5.5-5.5L46 6.5 40.5 12zm11 0 3-3 3 3-3 3z"/><path d="m38 6.5 2.5-2.5L43 6.5 40.5 9z" fill="currentColor"/></svg>
}
const paths = {
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3v5M16.5 3v5M4 10h16M8 14h2m3 0h2"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 6.8V12l3.5 2"/></>,
  pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  attire: <><path d="m12 2 8 10-8 10-8-10z"/><path d="m12 7 4 5-4 5-4-5z"/></>,
  music: <><path d="M9 17V6l10-2v11M9 9l10-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.3"/><ellipse cx="16" cy="15.5" rx="3" ry="2.3"/></>,
  pause: <path d="M9 5v14m6-14v14" strokeWidth="2.7"/>,
  right: <path d="m9 5 7 7-7 7"/>, left: <path d="m15 5-7 7 7 7"/>,
  down: <path d="M12 3v17m-6-6 6 6 6-6"/>, up: <path d="M12 21V4m-6 6 6-6 6 6"/>,
  menu: <path d="M3 8h18M3 15h18"/>,close:<path d="m5 5 14 14M19 5 5 19"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  phone:<path d="m7 3 3 5-2 2c1.5 3 3 4.5 6 6l2-2 5 3-1 3c-1 3-8 0-12-4S1 5 4 4z"/>
}
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
export function CalendarLink() { return <a className="calendar" href={w.calendar} download><Icon name="calendar"/>{w.calendarAction}</a> }
export function PinLink() { return <a className="text-link" href={w.mapURL || w.sms}>{w.mapURL ? l.directions : l.pin} <span aria-hidden="true">↗</span></a> }
