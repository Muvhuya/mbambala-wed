'use client'
import { useEffect, useRef, useState } from 'react'
import { wedding as w, labels as l } from '@/lib/content'
import { blank, Errors, limits, Reply, validate } from '@/lib/reply'
import { Icon } from './Marks'

const content = w.rsvp
const listKey = 'lm-replies-v1', pendingKey = 'lm-pending-v1'
type Saved = Reply & {revision:number}
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('')
function savedIds(): string[] {
  const list:unknown = JSON.parse(localStorage.getItem(listKey) || '[]')
  return Array.isArray(list) ? list.filter((id):id is string => typeof id === 'string' && /^[0-9a-f]{32}$/.test(id)) : []
}
async function api(data:object) {
  const response = await fetch('/api/rsvp', {method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result = await response.json()
  return {status:response.status, ok:response.ok, result}
}
export default function RSVP() {
  const [form,setForm] = useState<Reply>({...blank})
  const [ids,setIds] = useState<string[]>([])
  const [id,setId] = useState('')
  const [revision,setRevision] = useState(0)
  const [mode,setMode] = useState<'form'|'saved'|'loading'|'unavailable'>('form')
  const [errors,setErrors] = useState<Errors>({})
  const [notice,setNotice] = useState('')
  const [busy,setBusy] = useState(false)
  const lock = useRef(false)
  const iteration = useRef(0)
  const op = useRef('')
  const honeypot = useRef<HTMLInputElement>(null)
  const region = useRef<HTMLDivElement>(null)
  const focusHeading = () => requestAnimationFrame(() => region.current?.focus({preventScroll:true}))
  function show(record:Saved,handle:string) {
    setForm({attendance:record.attendance,name:record.name,phone:record.phone,email:record.email,diet:record.diet,message:record.message})
    setRevision(record.revision); setId(handle); setMode('saved')
  }
  async function retrieve(handle:string) {
    const version = ++iteration.current
    setId(handle); setMode('loading'); setNotice(''); setErrors({})
    try {
      await api({action:'begin'})
      const res = await api({action:'read',id:handle})
      if (version !== iteration.current) return
      if (!res.ok) throw new Error()
      show(res.result.reply,handle)
    } catch {
      if (version !== iteration.current) return
      setMode('unavailable'); setNotice(l.unavailable)
    }
  }
  useEffect(() => {
    try {
      const previous = savedIds(); setIds(previous)
      if (previous.length && !sessionStorage.getItem(pendingKey)) void retrieve(previous[previous.length-1])
    } catch { setNotice(l.allowStorage) }
    return () => { iteration.current++ }
  },[])
  function another() {
    iteration.current++; sessionStorage.removeItem(pendingKey); setId(''); setRevision(0)
    setForm({...blank}); setMode('form'); setErrors({}); setNotice(''); op.current=''; focusHeading()
  }
  function edit() { op.current=''; setMode('form'); setErrors({}); setNotice(''); focusHeading() }
  function change(field:keyof Reply,value:string) {
    setForm(prev=>({...prev,[field]:value,...(field==='attendance' && value==='decline' ? {diet:'',email:''} : {})}))
    setErrors(prev=>({...prev,[field]:undefined})); op.current=''
  }
  function invalid(issues:Errors) {
    setErrors(issues)
    const first = (Object.keys(blank) as (keyof Reply)[]).find(k=>issues[k])
    if (first) document.getElementById('reply-'+first)?.focus()
  }
  async function submit(e:React.FormEvent) {
    e.preventDefault()
    if (lock.current) return
    setNotice('')
    const checked = validate(form)
    if (Object.keys(checked.errors).length) { invalid(checked.errors); return }
    lock.current=true; setBusy(true)
    try {
      const ready = await api({action:'begin'})
      if (!ready.ok) throw new Error()
      let intent = sessionStorage.getItem(pendingKey)
      if (!id && !intent) { intent=random(); sessionStorage.setItem(pendingKey,intent) }
      const handles = savedIds()
      localStorage.setItem(listKey,JSON.stringify(handles))
      op.current ||= random()
      const res = await api({action:id?'update':'create',intent,id,revision,operation:op.current,reply:checked.value,website:honeypot.current?.value || ''})
      if (res.status===422) { invalid(res.result.errors); return }
      if (res.status===409) { setNotice(l.conflict); return }
      if (res.status===429) { setNotice(l.slowDown); return }
      if (!res.ok) throw new Error()
      const handle = res.result.id
      const current = [...new Set([...savedIds(),handle])]
      localStorage.setItem(listKey,JSON.stringify(current)); sessionStorage.removeItem(pendingKey)
      setIds(current); show(res.result.reply,handle); focusHeading()
    } catch { setNotice(l.unconfirmed) }
    finally { setBusy(false); lock.current=false }
  }
  function field(key: 'name'|'phone'|'email'|'diet'|'message', label:string) {
    const multiline = key==='diet' || key==='message'
    const optional = multiline || key==='email'
    const props = {id:'reply-'+key,name:key,value:form[key],maxLength:limits[key],required:!optional,disabled:busy,
      'aria-invalid':Boolean(errors[key]),'aria-describedby':errors[key]?'error-'+key:key==='email'?'email-hint':undefined,
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>change(key,e.target.value)}
    return <label className="field" htmlFor={props.id}><span>{label}{optional && <small> ({l.optional})</small>}</span>
      {multiline ? <textarea {...props} rows={key==='diet'?2:3}/> : <input {...props} type={key==='phone'?'tel':key==='email'?'email':'text'} autoComplete={key==='phone'?'tel':key==='email'?'email':'name'}/>}
      {key==='email' && <small id="email-hint">{content.emailHint}</small>}
      {errors[key] && <span className="error" id={'error-'+key}>{errors[key]}</span>}</label>
  }
  return <div ref={region} tabIndex={-1} aria-label={l.guestResponse}>
    {ids.length>0 && <div className="saved-picker"><label htmlFor="previous-reply">{l.savedReplies}</label>
      <select id="previous-reply" value={id} disabled={busy} onChange={e=>e.target.value ? void retrieve(e.target.value) : another()}>
        <option value="">{l.newGuest}</option>{ids.map((handle,i)=><option key={handle} value={handle}>{l.guest} {i+1}{handle===id && mode==='saved' ? ' · '+form.name : ''}</option>)}</select></div>}
    {mode==='loading' && <p role="status">{l.openingReply}</p>}
    {mode==='unavailable' && <div className="action-row"><button className="secondary" onClick={()=>retrieve(id)}>{l.retry}</button><button className="secondary" onClick={another}>{content.another}</button></div>}
    {mode==='saved' && <div className="saved"><p role="status">{form.attendance==='accept' ? content.acceptThanks : content.declineThanks}</p>
      {form.email && <span className="saved-name">{content.inviteRequested}</span>}
      <span className="saved-name">{l.savedFor} {form.name}</span><div className="action-row"><button className="submit" onClick={edit}>{content.edit}</button><button className="secondary" onClick={another}>{content.another}</button></div></div>}
    {mode==='form' && <form onSubmit={submit} noValidate aria-busy={busy}>
      <fieldset disabled={busy} aria-describedby={errors.attendance?'error-attendance':undefined}><legend>{l.response}</legend><div className="radio-row">
        {(['accept','decline'] as const).map(a=><label key={a}><input type="radio" id={a==='accept'?'reply-attendance':'reply-decline'} name="attendance" value={a} checked={form.attendance===a} required aria-invalid={Boolean(errors.attendance)} onChange={()=>change('attendance',a)}/>{a==='accept'?content.acceptLabel:content.declineLabel}</label>)}</div>
        {errors.attendance && <span id="error-attendance" className="error">{errors.attendance}</span>}</fieldset>
      <div className="field-row">{field('name',content.name)}{field('phone',content.phone)}</div>
      {form.attendance==='accept' && <>{field('email',content.email)}{field('diet',content.diet)}</>}{field('message',content.message)}
      <label className="trap" aria-hidden="true">{l.website}<input ref={honeypot} tabIndex={-1} autoComplete="off"/></label>
      <span aria-live="polite" className="sr">{Object.values(errors).filter(Boolean).join(' ')}</span>
      <p className="privacy">{content.privacy}</p><button className="submit" disabled={busy}>{busy?l.saving:notice?l.retrySend:id?l.saveChanges:content.submit}<Icon name="arrow"/></button>
      {id && <button type="button" disabled={busy} className="form-link" onClick={()=>retrieve(id)}>{l.openSaved}</button>}
    </form>}
    {notice && <p className="feedback" role="alert">{notice} <a href={w.tel}>{w.phoneDisplay}</a></p>}
  </div>
}
